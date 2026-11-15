import { publicStats } from '#lib/server/services/concerns.ts';
import { campaignCards } from '#lib/server/services/campaigns.ts';
import { UNIVERSITY } from '#lib/university.ts';
import type { PageServerLoad } from './$types';

// Published content only, and no identifiers: every query below selects display fields.
export const load: PageServerLoad = async () => {
	const [stats, campaigns] = await Promise.all([publicStats(), campaignCards()]);
	return { stats, statement: UNIVERSITY, campaigns };
};
