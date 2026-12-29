// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import starlightLinksValidator from 'starlight-links-validator';
import sidebarToc from './plugins/sidebar-toc/index.mjs';
import relativeMdLinks from 'astro-rehype-relative-markdown-links';

// The address the site is served at, set by the deploy workflow. Unset, it is served at /.
const url = process.env.SITE_URL;
const base = url ? new URL(url).pathname : '/';

export default defineConfig({
	site: url ? new URL(url).origin : undefined,
	base,
	trailingSlash: 'always',
	// IPv4 loopback: `localhost` binds only ::1, which an IPv4 proxy cannot reach.
	server: { host: '127.0.0.1' },
	// Turns relative links between pages (../guide/page.md#heading) into site URLs.
	markdown: {
		processor: unified({
			rehypePlugins: [[relativeMdLinks, { collectionBase: false, base, trailingSlash: 'always' }]],
		}),
	},
	integrations: [
		starlight({
			title: 'CNT',
			logo: { src: './src/assets/logo_icon.svg', alt: 'CNT' },
			favicon: '/favicon.svg',
			plugins: [starlightLinksValidator({ errorOnRelativeLinks: false }), sidebarToc({ minHeadingLevel: 2, maxHeadingLevel: 3 })],
			customCss: ['./src/styles/custom.css'],
			// The sidebar shows the helpers by group, so the previous and next page would not match it.
			pagination: false,
			components: {
				Header: './src/components/Header.astro',
				SiteTitle: './src/components/SiteTitle.astro',
				PageTitle: './src/components/PageTitle.astro',
				MarkdownContent: './src/components/MarkdownContent.astro',
			},
			expressiveCode: { defaultProps: { frame: 'code' }, styleOverrides: { borderRadius: '0.6rem' }, frames: { extractFileNameFromCode: false } },
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/condatainer/cnt' }],
			editLink: { baseUrl: 'https://github.com/condatainer/cnt/edit/main/site/' },
			sidebar: [
				{ label: 'Helpers', items: [{ autogenerate: { directory: 'helpers' } }] },
				{
					label: 'Contribute',
					items: [
						{ label: 'Add a Recipe', slug: 'contribute/recipe' },
						{ label: 'Add a Helper', slug: 'contribute/helper' },
						{ label: 'Keep a Recipe Current', slug: 'contribute/autoupdate' },
					],
				},
			],
		}),
	],
});
