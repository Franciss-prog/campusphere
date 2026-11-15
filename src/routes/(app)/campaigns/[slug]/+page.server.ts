import { error } from '@sveltejs/kit';
import { findCampaign, valueChip } from '#lib/campaigns.ts';
import { campaignContent, campaignProgress } from '#lib/server/services/campaigns.ts';
import { UNIVERSITY } from '#lib/university.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const campaign = findCampaign(params.slug);
	if (!campaign || campaign.slug !== params.slug) error(404, 'This campaign does not exist.');
	const [progress, content] = await Promise.all([
		campaignProgress([campaign.slug]),
		campaignContent(campaign.slug)
	]);
	return {
		campaign,
		progress: progress[campaign.slug],
		content,
		chip: valueChip(campaign.coreValue, UNIVERSITY.values)
	};
};
