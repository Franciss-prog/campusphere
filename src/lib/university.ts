// The university's Vision, Mission and Core Values. Fixed content: the landing page, campaigns
// and About page all render from here.

export type CoreValue = { name: string; text: string; focus: boolean };
export type UniversityStatement = {
	vision: string;
	mission: string;
	values: CoreValue[];
};

/** The value Campusphere is built on; highlighted wherever values are listed. */
export const FOCUS_VALUE = 'Service';

const VALUES: [name: string, text: string][] = [
	['Patriotism', 'Responsibility toward the university community.'],
	[
		'Service',
		'Collaboration and assistance among campus members. This is the value Campusphere is built on.'
	],
	['Integrity', 'Honest reporting and transparent progress updates.'],
	['Resilience', 'Developing solutions to overcome campus challenges.'],
	['Excellence', 'Supporting continuous improvement of campus services.'],
	['Faith', 'Compassion, respect, and responsibility.']
];

export const UNIVERSITY: UniversityStatement = {
	vision: 'A premier national university that develops leaders in the global knowledge economy.',
	mission:
		'A university committed to producing leaders by providing a 21st century learning environment through innovations in education, multidisciplinary research, and community and industry partnerships in order to nurture the spirit of nationhood, propel the national economy, and engage the world for sustainable development.',
	values: VALUES.map(([name, text]) => ({ name, text, focus: name === FOCUS_VALUE }))
};
