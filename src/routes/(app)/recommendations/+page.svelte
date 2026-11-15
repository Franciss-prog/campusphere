<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Banner from '#lib/components/shell/Banner.svelte';
	import ConcernCard from '#lib/components/ui/ConcernCard.svelte';
	import FormGuard from '#lib/components/ui/FormGuard.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import LinkTabs from '#lib/components/ui/LinkTabs.svelte';
	import Pager from '#lib/components/ui/Pager.svelte';
	import SortSelect from '#lib/components/ui/SortSelect.svelte';
	import SupportButton from '#lib/components/ui/SupportButton.svelte';
	import { STATUS_LABEL, STATUSES } from '#lib/status.ts';
	import { plural, withParams } from '#lib/format.ts';
	import { formState, val } from '#lib/form-state.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const SORT_TEXT = {
		supported: 'Sorted by what the community supports most.',
		newest: 'Newest first.',
		discussed: 'Most discussed first.',
		updated: 'Recently updated first.'
	} as const;

	const PROPOSAL_HEAD = {
		supported: 'Most supported solutions',
		newest: 'Newest solutions',
		discussed: 'Most discussed solutions'
	} as const;

	const VIEWS = [
		{ key: 'ideas', href: '/recommendations', label: 'Ideas', text: 'Share what should be better' },
		{
			key: 'solutions',
			href: '/recommendations?view=solutions',
			label: 'Proposed solutions',
			text: 'Back fixes proposed on concerns'
		}
	] as const;

	const tabs = $derived(
		data.view === 'ideas'
			? [
					{
						href: withParams(page.url, { status: null }),
						label: 'All',
						count: data.counts.all,
						current: !data.status
					},
					...STATUSES.filter((s) => s !== 'closed' || data.counts.counts.closed > 0).map((s) => ({
						href: withParams(page.url, { status: s }),
						label: STATUS_LABEL[s],
						count: data.counts.counts[s],
						current: data.status === s
					}))
				]
			: [
					{
						href: withParams(page.url, { category: null }),
						label: 'All',
						count: data.counts.all,
						current: !data.category
					},
					...data.categories
						.filter((c) => (data.counts.bySlug[c.slug] ?? 0) > 0 || c.slug === data.category)
						.map((c) => ({
							href: withParams(page.url, { category: c.slug }),
							label: c.name,
							count: data.counts.bySlug[c.slug] ?? 0,
							current: data.category === c.slug
						}))
				]
	);
	const markBest = $derived(
		data.view === 'solutions' && data.sort === 'supported' && data.list.page === 1
	);

	let photoName = $state('');
	let submitting = $state(false);
	let resetKey = $state(0);
	const err = $derived(formState(form, 'post'));
</script>

<svelte:head><title>Recommendations and Solutions | Campusphere</title></svelte:head>

<Banner
	title="Recommendations and Solutions"
	subtitle="Share an idea to make the campus better, or back a fix someone proposed. No account, no name."
/>

<nav class="views" aria-label="Recommendations and solutions">
	{#each VIEWS as v (v.key)}
		<a href={v.href} aria-current={data.view === v.key ? 'page' : undefined}
			><b>{v.label}</b><span>{v.text}</span></a
		>
	{/each}
</nav>

{#if data.view === 'ideas'}
	<form
		class="compose"
		method="POST"
		action="?/post"
		enctype="multipart/form-data"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				submitting = false;
				resetKey++;
				await update({ reset: false, navigate: false });
			};
		}}
	>
		<FormGuard {resetKey} />
		<label for="idea">What should be better on campus?</label>
		<textarea
			id="idea"
			name="idea"
			class="input"
			placeholder="Describe your idea in a sentence or two"
			maxlength="1000"
			required
			aria-invalid={err?.errors?.idea ? 'true' : undefined}
			aria-describedby="idea-note">{val(err, 'idea')}</textarea
		>
		{#if err?.errors?.idea}<p class="err" role="alert">{err.errors.idea}</p>{/if}
		{#if err?.errors?.photo}<p class="err" role="alert">{err.errors.photo}</p>{/if}
		{#if err?.message}<p class="flash bad mt-3" role="alert">{err.message}</p>{/if}
		{#if data.campaigns.length}
			{@const chosen = err ? val(err, 'campaign') : (data.campaign ?? '')}
			<div class="camp">
				<label for="campaign">Part of a campaign? <span>(optional)</span></label>
				<select id="campaign" name="campaign" class="input">
					<option value="" selected={!chosen}>Not part of a campaign</option>
					{#each data.campaigns as c (c.slug)}
						<option value={c.slug} selected={chosen === c.slug}>{c.title}</option>
					{/each}
				</select>
				<a class="lk" href="/campaigns">What are campaigns?</a>
			</div>
		{/if}
		<div class="row">
			<label class="btn btn-o btn-sm photo">
				<Icon name="img" size={18} />{photoName ? 'Change photo' : 'Add a photo'}
				<input
					type="file"
					name="photo"
					accept="image/jpeg,image/png,image/webp"
					class="sr-only"
					onchange={(e) => (photoName = e.currentTarget.files?.[0]?.name ?? '')}
				/>
			</label>
			{#if photoName}<span class="fname">{photoName}</span>{/if}
			<span class="note" id="idea-note"
				>Please don't include personal details about yourself or others.</span
			>
			<button class="btn btn-p" type="submit" disabled={submitting}>
				{submitting ? 'Posting…' : 'Post anonymously'}
			</button>
		</div>
	</form>

	<div class="listhead">
		<div>
			<h2 class="disp" id="recent">Recent recommendations</h2>
			<p>{SORT_TEXT[data.sort]}</p>
		</div>
		<SortSelect
			value={data.sort}
			options={[
				['supported', 'Most supported'],
				['newest', 'Newest'],
				['discussed', 'Most discussed']
			]}
		/>
	</div>

	<LinkTabs label="Filter by status" items={tabs} />

	{#if data.list.items.length}
		<div class="card-grid">
			{#each data.list.items as item (item.id)}
				<ConcernCard {item} />
			{/each}
		</div>
		<Pager page={data.list.page} perPage={data.list.perPage} total={data.list.total} noun="ideas" />
	{:else}
		<div class="empty">
			<p>
				{data.status
					? `No recommendations are ${STATUS_LABEL[data.status].toLowerCase()} right now.`
					: 'No recommendations yet. Be the first to share an idea.'}
			</p>
			{#if data.status}<a class="btn btn-o" href={withParams(page.url, { status: null })}
					>Show all recommendations</a
				>{:else}<a class="btn btn-o" href="#idea">Share an idea</a>{/if}
		</div>
	{/if}
{:else}
	<div class="listhead">
		<div>
			<h2 class="disp">{PROPOSAL_HEAD[data.sort]}</h2>
			<p>Each solution is proposed on a concern. Open the concern to discuss it.</p>
		</div>
		<SortSelect
			value={data.sort}
			options={[
				['supported', 'Most supported'],
				['newest', 'Newest'],
				['discussed', 'Most discussed']
			]}
		/>
	</div>

	<LinkTabs label="Filter by category" items={tabs} />

	{#if data.list.items.length}
		<ol class="props mt-[22px]">
			{#each data.list.items as p, i (p.id)}
				{@const best = markBest && i === 0 && p.supportCount > 0}
				<li class="prop" class:best>
					<div>
						<div class="on">
							On <a href="/concerns/{p.concernId}">{p.concernTitle}</a>
						</div>
						{#if p.adopted}<span class="adopted">Adopted by staff</span>{/if}
						{#if best}<span class="bestlbl">Most supported</span>{/if}
						<h3 class="disp">{p.title}</h3>
						<p>{p.description}</p>
						<a class="x" href="/concerns/{p.concernId}#prop-h"
							>{plural(p.commentCount, 'comment')}</a
						>
					</div>
					<SupportButton
						action="?/supportProposal"
						id={p.id}
						supported={p.supported}
						count={p.supportCount}
						label={p.title}
					/>
				</li>
			{/each}
		</ol>
		<Pager
			page={data.list.page}
			perPage={data.list.perPage}
			total={data.list.total}
			noun="solutions"
		/>
	{:else}
		<div class="empty">
			<p>
				No solutions {data.category ? 'in this category ' : ''}yet. Open a concern and suggest a
				fix.
			</p>
			<a class="btn btn-o" href="/concerns">Browse concerns</a>
		</div>
	{/if}
{/if}

<style>
	.views {
		margin-top: 24px;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 6px;
		padding: 6px;
		border: 1px solid var(--line);
		border-radius: 20px;
		background: #fff;
	}
	.views a {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 12px 18px;
		border-radius: 14px;
		transition: background 0.2s;
	}
	.views a:hover {
		background: var(--rose);
	}
	.views a[aria-current='page'] {
		background: var(--red);
		color: #fff;
	}
	.views b {
		font-size: 16px;
	}
	.views span {
		font-size: 14px;
		color: var(--muted);
	}
	.views a[aria-current='page'] span {
		color: #ffe9e6;
	}
	.props {
		list-style: none;
	}
	.prop {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 20px;
		align-items: center;
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 20px;
		padding: 22px 24px;
		margin-bottom: 14px;
	}
	.prop.best {
		border-color: var(--hover-line);
		box-shadow: inset 4px 0 0 var(--red);
	}
	.on {
		font-size: 14px;
		color: var(--muted);
		margin-bottom: 6px;
	}
	.on a {
		color: var(--red-d);
		font-weight: 700;
	}
	.on a:hover {
		text-decoration: underline;
	}
	.bestlbl {
		display: inline-block;
		font-size: 13px;
		font-weight: 700;
		color: var(--red-d);
		margin-bottom: 4px;
	}
	.prop h3 {
		font-size: 21px;
		line-height: 1.2;
	}
	.prop p {
		margin-top: 6px;
		color: var(--muted);
		font-size: 15.5px;
		max-width: 640px;
	}
	.x {
		display: inline-flex;
		margin-top: 6px;
		min-height: 36px;
		align-items: center;
		font-size: 14px;
		color: var(--muted);
	}
	.x:hover {
		color: var(--red);
	}
	.compose {
		margin-top: 24px;
		background: #fff;
		border: 1px solid var(--line);
		border-radius: 22px;
		padding: 28px 30px;
	}
	.compose > label {
		display: block;
		font-weight: 700;
		font-size: 17px;
		margin-bottom: 10px;
	}
	.compose textarea {
		min-height: 96px;
		background: var(--rose);
	}
	.compose textarea:focus {
		background: #fff;
	}
	.camp {
		margin-top: 14px;
		display: flex;
		align-items: center;
		gap: 10px 14px;
		flex-wrap: wrap;
	}
	.camp label {
		font-weight: 600;
		font-size: 15px;
	}
	.camp label span {
		font-weight: 500;
		color: var(--muted);
	}
	.camp select {
		width: auto;
		min-width: 240px;
		max-width: 100%;
		min-height: 44px;
	}
	#recent {
		scroll-margin-top: 16px;
	}
	.row {
		margin-top: 14px;
		display: flex;
		align-items: center;
		gap: 14px;
		flex-wrap: wrap;
	}
	.photo {
		cursor: pointer;
	}
	.photo:focus-within {
		outline: 3px solid var(--red);
		outline-offset: 3px;
	}
	.fname {
		font-size: 14px;
		color: var(--ink);
		max-width: 180px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.note {
		flex: 1;
		font-size: 14px;
		color: var(--muted);
		min-width: 200px;
	}
	@media (max-width: 640px) {
		.prop {
			grid-template-columns: 1fr;
		}
		.views {
			grid-template-columns: 1fr;
		}
		.compose {
			padding: 22px 18px;
		}
		.row .btn-p {
			width: 100%;
		}
	}
</style>
