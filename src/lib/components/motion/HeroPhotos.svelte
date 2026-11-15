<script lang="ts">
	import { reducedMotion } from './reduced.svelte.ts';

	type Photo = { src: string; pos?: string };

	let {
		photos,
		interval = 7000,
		caption
	}: { photos: Photo[]; interval?: number; caption?: string } = $props();

	const reduce = reducedMotion();
	let active = $state(0);

	// Crossfade through the photos; stays on the first one when motion is unwelcome.
	$effect(() => {
		if (reduce.value || photos.length < 2) {
			active = 0;
			return;
		}
		const id = setInterval(() => (active = (active + 1) % photos.length), interval);
		return () => clearInterval(id);
	});
</script>

<div class="photos" aria-hidden="true" style="--hold:{interval * 2}ms">
	{#each photos as p, i (p.src)}
		<div class="slide" class:on={i === active}>
			<img
				src={p.src}
				alt=""
				style="object-position:{p.pos ?? 'center'}"
				loading={i === 0 ? 'eager' : 'lazy'}
				fetchpriority={i === 0 ? 'high' : 'auto'}
				decoding="async"
			/>
		</div>
	{/each}
	<div class="veil"></div>
	{#if caption}
		<p class="cap">
			<span class="dots">
				{#each photos as p, i (p.src)}<i class:on={i === active}></i>{/each}
			</span>{caption}
		</p>
	{/if}
</div>

<style>
	.photos {
		position: absolute;
		inset: 0;
		z-index: 0;
		pointer-events: none;
		overflow: hidden;
	}
	.slide {
		position: absolute;
		inset: 0;
		opacity: 0;
		transition: opacity 1.8s ease;
		/* Duotone: photo luminance painted onto the hero red. */
		mix-blend-mode: luminosity;
	}
	.slide.on {
		opacity: 0.42;
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(1) contrast(1.15) brightness(1.05);
		transform: scale(1.12);
		transform-origin: 70% 40%;
	}
	.slide.on img {
		animation: drift var(--hold) linear forwards;
	}
	@keyframes drift {
		from {
			transform: scale(1.12) translate3d(1.5%, 0, 0);
		}
		to {
			transform: scale(1.02) translate3d(-1%, -1%, 0);
		}
	}
	/* Keep the copy column legible: deepen the left, fade to the photo on the right. */
	.veil {
		position: absolute;
		inset: 0;
		background:
			linear-gradient(
				100deg,
				var(--red) 0%,
				color-mix(in srgb, var(--red) 82%, transparent) 34%,
				color-mix(in srgb, var(--red) 20%, transparent) 70%,
				transparent 100%
			),
			linear-gradient(to top, color-mix(in srgb, var(--red-d) 70%, transparent), transparent 40%);
	}
	.cap {
		position: absolute;
		right: 64px;
		bottom: 150px;
		display: flex;
		align-items: center;
		gap: 12px;
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: #fff1ee;
	}
	.dots {
		display: inline-flex;
		gap: 6px;
	}
	.dots i {
		width: 6px;
		height: 6px;
		border-radius: 999px;
		background: rgba(255, 246, 243, 0.45);
		transition:
			width 0.5s ease,
			background 0.5s ease;
	}
	.dots i.on {
		width: 22px;
		background: #fff6f3;
	}
	@media (max-width: 1240px) {
		.cap {
			right: 16px;
			bottom: 80px;
		}
	}
	@media (max-width: 980px) {
		.slide.on {
			opacity: 0.3;
		}
		.veil {
			background: linear-gradient(
				to bottom,
				color-mix(in srgb, var(--red) 55%, transparent),
				color-mix(in srgb, var(--red) 85%, transparent)
			);
		}
		.cap {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.slide {
			transition: none;
		}
		.slide.on img {
			animation: none;
		}
	}
</style>
