<script lang="ts">
	import CountUp from '#lib/components/motion/CountUp.svelte';
	import ResolvedBar from '#lib/components/campaigns/ResolvedBar.svelte';
	import Eyebrow from './Eyebrow.svelte';
	import { progressLine, type CampaignCardData } from '#lib/campaigns.ts';

	let {
		campaigns,
		stats
	}: {
		campaigns: CampaignCardData[];
		stats: {
			concerns: number;
			recommendations: number;
			resolved: number;
			proposals: number;
			includesDemoData: boolean;
		};
	} = $props();

	const STATS = $derived([
		['Concerns reported', stats.concerns],
		['Recommendations shared', stats.recommendations],
		['Resolved', stats.resolved],
		['Solutions proposed', stats.proposals]
	] as const);
</script>

<section class="eng" id="engage" aria-labelledby="eng-h">
	<Eyebrow n="05" label="In Practice" step="See the change" />
	<h2 class="disp" id="eng-h">See what changes.</h2>
	<p class="lead">
		Every campaign is a lesson and a record. Follow its progress, read what others learned, and add
		your own.
	</p>

	<div class="grid">
		<div class="panel">
			<h3 class="disp">Campaign progress</h3>
			<p class="sub">
				Resolved concerns and recommendations, out of everything posted under each campaign. Counts
				only items posted under a campaign. Some items belong to none or to more than one, so these
				do not add up to the overall totals.
			</p>
			<ul class="prog">
				{#each campaigns as c (c.slug)}
					{@const line = progressLine(c.progress)}
					<li>
						<div class="top">
							<a href="/campaigns/{c.slug}">{c.title}</a>
							{#if line}<span>{line}</span>{/if}
						</div>
						<ResolvedBar progress={c.progress} />
					</li>
				{/each}
			</ul>
		</div>

		<div class="side">
			<div class="panel">
				<h3 class="disp">Community contributions</h3>
				<p class="sub">Overall totals for everything published, under a campaign or not.</p>
				<dl class="stats">
					{#each STATS as [label, n] (label)}
						<div>
							<dt>{label}</dt>
							<dd><CountUp to={n} class="disp" /></dd>
						</div>
					{/each}
				</dl>
				{#if stats.includesDemoData}
					<p class="demo">
						Includes demonstration data for this project. Sample items are not real campus reports.
					</p>
				{/if}
			</div>

			<div class="panel read">
				<h3 class="disp">Follow it through</h3>
				<p class="sub">
					Back the fixes people propose, and follow each concern from report to resolution.
				</p>
				<div class="acts">
					<a class="btn btn-p" href="/recommendations?view=solutions">See proposed solutions</a>
					<a class="btn btn-o" href="/concerns">Follow the concerns</a>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.eng {
		background: var(--rose);
		padding: 120px 64px;
		scroll-margin-top: 16px;
	}
	h2 {
		font-size: clamp(36px, 4.6vw, 72px);
		line-height: 1;
	}
	.lead {
		margin-top: 14px;
		font-size: 19px;
		color: var(--muted);
		max-width: 600px;
		line-height: 1.55;
	}
	.grid {
		margin-top: 48px;
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
		gap: 20px;
		align-items: start;
	}
	.side {
		display: grid;
		gap: 20px;
	}
	.prog {
		margin-top: 18px;
		list-style: none;
		display: grid;
		gap: 22px;
	}
	.top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 2px 14px;
		margin-bottom: 8px;
	}
	.top a {
		font-weight: 700;
		font-size: 17px;
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		text-decoration: underline;
		text-decoration-color: var(--outline-line);
		text-underline-offset: 3px;
	}
	.top a:hover {
		color: var(--red);
	}
	.top span {
		font-size: 14px;
		color: var(--muted);
	}
	.stats {
		margin-top: 18px;
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20px;
	}
	.stats div {
		display: flex;
		flex-direction: column-reverse;
	}
	.stats dt {
		color: var(--muted);
		font-size: 14.5px;
	}
	.stats dd :global(span) {
		font-size: 46px;
		line-height: 1;
		color: var(--red);
	}
	.demo {
		margin-top: 18px;
		padding-top: 14px;
		border-top: 1px solid var(--line);
		font-size: 14px;
		line-height: 1.5;
		color: var(--muted);
	}
	.acts {
		margin-top: 20px;
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	@media (max-width: 980px) {
		.eng {
			padding: 80px 16px;
		}
		.grid {
			grid-template-columns: 1fr;
			margin-top: 32px;
		}
		.panel {
			padding: 22px 18px;
		}
	}
</style>
