import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { randomBytes } from 'node:crypto';
import { db, pool, t } from '../db/index.ts';
import { createConcern, publicStats } from './concerns.ts';
import { campaignContent, campaignProgress, campaignTagIds } from './campaigns.ts';

if (process.env.NEON_BRANCH === 'production') {
	throw new Error('Refusing to run DB integration tests against the production branch.');
}

// A throwaway tag stands in for a campaign tag, so the test never touches the real ones.
const slug = `test-campaign-${randomBytes(4).toString('hex')}`;
const slug2 = `test-campaign-${randomBytes(4).toString('hex')}`;
const missing = `test-missing-${randomBytes(4).toString('hex')}`;
const concernIds: number[] = [];
let tagId: number;
let tag2Id: number | undefined;

async function concern(
	kind: 'concern' | 'recommendation',
	visibility: 'published' | 'pending',
	tagIds: number[] = [tagId]
) {
	const id = await createConcern({
		kind,
		title: `Campaign test ${kind} ${Date.now()}`,
		description: 'Integration test item, removed after the run.',
		categoryId: null,
		location: null,
		images: [],
		isSensitive: false,
		visibility,
		tokenHash: randomBytes(32).toString('hex'),
		tagIds
	});
	concernIds.push(id);
	return id;
}

beforeAll(async () => {
	const [tag] = await db()
		.insert(t.tag)
		.values({ name: 'Test campaign', slug })
		.returning({ id: t.tag.id });
	tagId = tag.id;
	await concern('concern', 'published');
	const resolved = await concern('concern', 'published');
	await db().update(t.concern).set({ currentStatus: 'resolved' }).where(eq(t.concern.id, resolved));
	await concern('recommendation', 'published');
	await concern('concern', 'pending'); // not counted
});

afterAll(async () => {
	if (concernIds.length) await db().delete(t.concern).where(inArray(t.concern.id, concernIds));
	if (tagId) await db().delete(t.tag).where(eq(t.tag.id, tagId));
	if (tag2Id) await db().delete(t.tag).where(eq(t.tag.id, tag2Id));
	await pool().end();
});

describe('campaignProgress', () => {
	it('counts only published items linked through the tag', async () => {
		const p = await campaignProgress([slug, missing]);
		expect(p[slug]).toEqual({
			tagExists: true,
			concerns: 2,
			recommendations: 1,
			resolved: 1,
			total: 3
		});
	});

	it('returns zeros for a campaign whose tag does not exist', async () => {
		const p = await campaignProgress([missing]);
		expect(p[missing]).toEqual({
			tagExists: false,
			concerns: 0,
			recommendations: 0,
			resolved: 0,
			total: 0
		});
		expect(await campaignTagIds([missing])).toEqual({});
	});
});

describe('campaignContent', () => {
	it('lists published items per kind without identifiers', async () => {
		const c = await campaignContent(slug);
		expect(c.concerns).toHaveLength(2);
		expect(c.recommendations).toHaveLength(1);
		const keys = [...c.concerns, ...c.recommendations].flatMap(Object.keys);
		expect(keys).not.toContain('authorTokenHash');
		expect(keys).not.toContain('supported');
	});
});

// Documents how the homepage numbers relate: publicStats() counts every published item, while
// campaignProgress() counts only items tagged with a campaign, once per campaign tag.
describe('publicStats vs campaignProgress', () => {
	it('counts overall totals separately from per-campaign totals', async () => {
		const [tag2] = await db()
			.insert(t.tag)
			.values({ name: 'Test campaign 2', slug: slug2 })
			.returning({ id: t.tag.id });
		tag2Id = tag2.id;
		const before = await publicStats();
		const progressBefore = await campaignProgress([slug, slug2]);

		await concern('concern', 'published', []); // under no campaign
		await concern('concern', 'published', [tagId, tag2.id]); // under two campaigns
		await concern('concern', 'pending', [tag2.id]); // not published: counted nowhere

		const after = await publicStats();
		const progress = await campaignProgress([slug, slug2]);

		// Overall: both published items, each once.
		expect(after.concerns - before.concerns).toBe(2);
		expect(after.reported - before.reported).toBe(2);
		expect(after.proposals).toBe(before.proposals);
		// Per campaign: the untagged item is absent; the double-tagged item counts in both.
		expect(progress[slug].concerns - progressBefore[slug].concerns).toBe(1);
		expect(progress[slug2].concerns - progressBefore[slug2].concerns).toBe(1);
	});

	it('flags demonstration data exactly when published seed rows exist', async () => {
		const [c] = await db()
			.select({ n: sql<number>`count(*)::int` })
			.from(t.concern)
			.where(and(eq(t.concern.visibility, 'published'), eq(t.concern.source, 'seed')));
		const [p] = await db()
			.select({ n: sql<number>`count(*)::int` })
			.from(t.proposal)
			.where(and(eq(t.proposal.visibility, 'published'), eq(t.proposal.source, 'seed')));
		expect((await publicStats()).includesDemoData).toBe(c.n + p.n > 0);
	});
});
