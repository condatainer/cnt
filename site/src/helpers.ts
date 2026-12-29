// The helper pages, sorted by name.
// The build fails when a page has no helper, or a helper in Git has no page.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { getCollection } from 'astro:content';

export const groups = ['Notebooks and R', 'Code editors', 'Desktop apps', 'AI agents'];

export async function getHelpers() {
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	const pages = (await getCollection('docs', ({ id }) => id.startsWith('helpers/')))
		.map(({ id, data }) => ({ name: id.slice('helpers/'.length), href: `${base}/${id}/`, description: data.description, group: data.group, project: data.project }))
		.sort((a, b) => a.name.localeCompare(b.name));
	const helpers = execFileSync('git', ['ls-files', '../helpers'], { encoding: 'utf8' })
		.split('\n')
		.filter((path) => path && existsSync(path))
		.map((path) => path.slice('../helpers/'.length));

	for (const { name, group } of pages) {
		if (!helpers.includes(name)) throw new Error(`helpers/${name} is not in Git, but it has a page`);
		if (!groups.includes(group ?? '')) throw new Error(`the page of ${name} needs a group: ${groups.join(', ')}`);
	}
	for (const name of helpers) {
		if (!pages.some((page) => page.name === name)) throw new Error(`helpers/${name} has no page`);
	}
	return pages;
}

// What a helper needs and starts with, read from the headers of its script.
export function getFacts(name: string) {
	const script = readFileSync(`../helpers/${name}`, 'utf8');
	const header = (key: string) => script.match(new RegExp(`^#${key}:[ \\t]*(.*)$`, 'm'))?.[1].trim();

	const cpus = header('NCPU') ?? '1';
	const memory = header('MEM')?.replace(/G$/, ' GiB');
	const hours = Number(header('TIME')?.split(':')[0]);
	const needsEnv = header('ENV_REQUIRED') !== undefined || header('ENV_PACKAGE') !== undefined;
	return {
		environment: needsEnv ? 'Required' : 'Optional',
		runs: header('SINGLETON') !== undefined ? 'One' : 'Several',
		resources: [`${cpus} CPUs`, memory, hours && `${hours} hours`].filter(Boolean).join(', '),
	};
}

let icons = 0;

// Gives the ids in an SVG a number of their own, since one page can show an icon more than once.
export function uniqueIds(svg: string) {
	const n = ++icons;
	return svg.replace(/\bid="([^"]+)"/g, `id="$1-${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-${n})`);
}
