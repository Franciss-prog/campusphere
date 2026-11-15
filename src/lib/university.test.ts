import { describe, expect, it } from 'vitest';
import { FOCUS_VALUE, UNIVERSITY } from './university.ts';

describe('UNIVERSITY', () => {
	it('has a vision, a mission and six core values', () => {
		expect(UNIVERSITY.vision).toBeTruthy();
		expect(UNIVERSITY.mission).toBeTruthy();
		expect(UNIVERSITY.values.map((v) => v.name)).toEqual([
			'Patriotism',
			'Service',
			'Integrity',
			'Resilience',
			'Excellence',
			'Faith'
		]);
	});
	it('marks only the focus value', () => {
		expect(UNIVERSITY.values.filter((v) => v.focus).map((v) => v.name)).toEqual([FOCUS_VALUE]);
	});
});
