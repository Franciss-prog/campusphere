import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

// The Solution Hub now lives on the Recommendations page; keep old links working.
export const load: PageServerLoad = ({ url }) => {
	const q = new URLSearchParams(url.searchParams);
	q.set('view', 'solutions');
	redirect(301, `/recommendations?${q}`);
};
