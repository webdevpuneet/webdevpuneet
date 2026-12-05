import ImageSlicerTool from '@/components/ImageSlicerTool';
import SeoSection from '@/components/SeoSection';
import IndexOnly from '@/components/SeoSection/IndexOnly';
import AdSlot from '@/components/AdSlot';
import styles from '../tool-page.module.css';

const OG_IMAGE = 'https://webdevpuneet.com/images/image-slicer.png';
const URL = 'https://webdevpuneet.com/image-slicer/';

// TEST MODE (2026-12-05): status 'testing' in tools-registry.js and noindex here.
// When it goes live: set status 'live', robots index true, add it to ImageToolsTopNav and the Image Tools category.
const INDEXABLE = false;

const howToSteps = [
  { title: 'Open your image', text: 'Click Upload image, drop a file onto the workspace or paste a screenshot with Ctrl+V. JPG, PNG, WebP, GIF and BMP all work. The picture opens at a size that fits the screen, and its width and height in pixels show in the sidebar. Use Try a sample image if you only want to see how the tool behaves.' },
  { title: 'Drag guides out of the rulers', text: 'Press on the top ruler and drag down to place a vertical cut, or press on the left ruler and drag right for a horizontal cut. A label next to the pointer shows the exact pixel position, and a guide snaps to the middle of the image when you get close. Drag a guide to move it, or drag it back onto a ruler to delete it.' },
  { title: 'Or let the tool place them', text: 'The presets cut the picture into equal columns, rows or a grid in one click, including 3 × 1, 3 × 2 and 3 × 3 for an Instagram profile grid and 2 to 5 slides for a swipe carousel. Equal grid takes any number of columns and rows, and Cut every N pixels slices a tall email banner into strips of a fixed height.' },
  { title: 'Fine-tune the positions', text: 'Every guide is listed in the sidebar with its position in pixels, so you can type an exact value. You can also click a guide and nudge it with the arrow keys, one pixel at a time or ten with Shift held. Add vertical and Add horizontal place a guide at a number you type. Undo and Redo step back and forward through your changes.' },
  { title: 'Check the slices', text: 'Each section on the canvas shows its number and size in pixels, and the Slices panel underneath shows a thumbnail of every piece. Hover a thumbnail to highlight that section on the image. If your picture has white borders between photos, set a gap and those pixels are left out of the slices.' },
  { title: 'Download', text: 'Pick a format and file naming, then download one slice from its card or every slice at once as a ZIP. For sliced emails, open HTML table to copy the table code that puts the pieces back together in the right order.' },
];

const faqs = [
  { q: 'How do I split an image into equal parts?', a: 'Open the image, type the number of columns and rows under Equal grid and press Apply. For common layouts use a preset such as 2 columns, 2 × 2 or 3 × 3. When the width or height does not divide evenly, the extra pixel goes to some of the pieces, so a 1000 px wide image in 3 columns gives slices of 333 and 334 px.' },
  { q: 'How do I place a cut at an exact pixel?', a: 'Type the position into Add vertical or Add horizontal, or drag a guide roughly into place and then edit its number in the Guides list. You can also select a guide and move it with the arrow keys, one pixel per press or ten with Shift.' },
  { q: 'How do I remove a guide?', a: 'Drag it back onto either ruler, double-click it, select it and press Delete, or press the cross next to it in the Guides list. Reset removes every guide and gap at once, and Undo brings back anything you removed by mistake.' },
  { q: 'How do I make an Instagram grid post?', a: 'Pick 3 × 1, 3 × 2 or 3 × 3 under Instagram grid. The file names switch to posting order, so post-01 is the bottom-right tile. Instagram shows the newest post first, which means you upload post-01 first and the top-left tile last. The profile grid displays each tile as a portrait crop, so keep faces and text away from the left and right edges of each tile.' },
  { q: 'Can I slice an email banner or a long landing page design?', a: 'Yes. Set Cut every N pixels to the strip height you want, for example 300, and press Rows. Then open HTML table under the slices, set the path where the images will be hosted and copy a table that stacks the strips with no gaps between them. Keep a few lines of real text in the email as well, because many inboxes block images until the reader allows them.' },
  { q: 'What is the gap setting for?', a: 'A gap cuts that many pixels out at every guide. Use it on a collage or contact sheet that has white lines between the photos: set the gap to the width of the line and each slice contains only the photo. The cut-out areas show as red stripes on the canvas.' },
  { q: 'Which format should I download?', a: 'Same as original keeps JPG as JPG and PNG as PNG. Choose PNG for screenshots, text and anything with transparency, JPEG for photos where a smaller file matters, and WebP for the smallest files on a website. GIF and BMP images are saved as PNG. JPEG has no transparency, so transparent areas become white.' },
  { q: 'Will the slices lose quality?', a: 'No resizing takes place: each slice keeps the exact pixels from the original. PNG output is lossless. JPEG and WebP are compressed again when saved, and the quality slider controls how much. At 90 percent or more the difference is very hard to see.' },
  { q: 'Is my image uploaded?', a: 'No. The image is opened, cut and saved inside your browser with the Canvas API, and the ZIP is built on your device too. Nothing is sent to a server, so you can use it for client work and unpublished designs.' },
  { q: 'Is there a size limit?', a: 'There is no limit set by the tool. Very large images, such as 15,000 px wide scans, depend on your browser and its memory, and phones run out sooner than computers. If a slice fails, try fewer or smaller slices.' },
];

export const metadata = {
  title: 'Image Slicer: Split an Image into Pieces with Guides',
  description: 'Split any image into a grid, rows or exact pieces: drag guides from the rulers or use presets for Instagram grids and email banners, then download a ZIP. Free.',
  authors: [{ name: 'Puneet Sharma', url: 'https://www.webdevpuneet.com/' }],
  robots: { index: INDEXABLE, follow: true },
  alternates: { canonical: URL },
  icons: { icon: '/icons/image-slicer.svg', shortcut: '/icons/image-slicer.svg' },
  openGraph: {
    type: 'website', url: URL, siteName: 'webdevpuneet.com',
    title: 'Image Slicer: Split an Image into Pieces',
    description: 'Drag guides from the rulers or use presets for Instagram grids and email banners, then download every slice as a ZIP. Free, in your browser.',
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'Image Slicer by webdevpuneet.com' }],
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image', site: '@webdevpuneet',
    title: 'Image Slicer: Split an Image into Pieces',
    description: 'Cut any image into a grid or exact pieces with ruler guides, then download a ZIP. Free, in your browser.',
    images: [OG_IMAGE],
  },
};

const faqSchema = {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};

const howToSchema = {
  '@context': 'https://schema.org', '@type': 'HowTo',
  name: 'How to split an image into pieces',
  step: howToSteps.map((st, i) => ({ '@type': 'HowToStep', position: i + 1, name: st.title, text: st.text })),
};

const softwareSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Image Slicer',
  url: URL,
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'Web',
  browserRequirements: 'Requires JavaScript',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  description: 'Split an image into pieces in the browser. Drag cutting guides from the rulers, use equal grid, Instagram and carousel presets or cut every N pixels, then download each slice or all of them as a ZIP.',
  featureList: [
    'Draggable vertical and horizontal guides from rulers',
    'Exact pixel positions and arrow-key nudging',
    'Equal grid with optional gaps',
    'Instagram grid and carousel presets',
    'Cut every N pixels for email banners',
    'Slice sizes shown on the canvas',
    'PNG, JPEG and WebP output',
    'Download one slice or all as a ZIP',
    'HTML table for sliced emails',
    'Undo and redo',
  ],
  author: { '@type': 'Person', name: 'Puneet Sharma', url: 'https://www.webdevpuneet.com/' },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://webdevpuneet.com' },
    { '@type': 'ListItem', position: 2, name: 'Image Tools', item: 'https://webdevpuneet.com/image-tools/' },
    { '@type': 'ListItem', position: 3, name: 'Image Slicer', item: URL },
  ],
};

const SEO = {
  slug: 'image-slicer',
  title: 'Image Slicer: Cut a Picture into a Grid, Rows or Exact Pieces',
  about: {
    title: 'Cut an Image Exactly Where You Want, Like in a Design App',
    description: `Most image splitters only offer an equal grid. That is fine for a 3 × 3 Instagram post, but not when the cut has to fall between two products in a banner, under a headline, or at the edge of a button in an email design. This tool works the way Photoshop and Figma do: there are rulers along the top and left of the image, and you drag guides out of them to mark the cuts. Every area between the guides becomes its own image.

**Guides you can see and measure.** While you drag, a label shows the position in pixels, and the ruler marks where every guide sits. Each section of the image displays its number and size, so you can check that a strip is exactly 600 px wide before you download. Guides can also be typed in, nudged with the arrow keys or snapped to the centre.

**Presets for the common jobs.** Equal grids, 3 × 1 to 3 × 3 Instagram grids, 2 to 5 slide carousels and fixed-height strips for long email banners each take one click. A gap setting leaves out the white lines between photos in a collage.

**Ready to use.** Slices download one at a time or together as a ZIP, as PNG, JPEG or WebP, named by row and column, in order, or in Instagram posting order. For email designers there is also an HTML table that reassembles the slices. The whole job runs in your browser, so the image never leaves your device. To shrink the slices afterwards, use the [Image Compressor](/image-compressor/).`,
  },
  features: [
    '**Ruler guides** - drag vertical cuts from the top ruler and horizontal cuts from the left ruler',
    '**Pixel-exact placement** - live position while dragging, typed positions, arrow-key nudging and centre snap',
    '**Sizes on the canvas** - every section shows its number and width × height',
    '**Equal grid** - any number of columns and rows, with optional gaps between them',
    '**Instagram and carousel presets** - 3 × 1, 3 × 2, 3 × 3 grids and 2 to 5 slide carousels',
    '**Cut every N pixels** - slice tall email banners and page designs into strips',
    '**Slice previews** - thumbnails of every piece, linked to the canvas on hover',
    '**PNG, JPEG or WebP** - keep the original format or convert, with a quality setting',
    '**ZIP download** - all slices at once, named by row and column, in order or in posting order',
    '**Email HTML table** - copy code that puts the slices back together in an email',
    '**Undo and redo** - step back through guide and gap changes',
    '**Private** - nothing is uploaded; paste from the clipboard or drop a file',
  ],
  howToUse: { type: 'steps', items: howToSteps },
  useCases: [
    { icon: 'TABLE', title: 'Instagram grid posts', desc: 'Cut a wide or square artwork into 3, 6 or 9 tiles that join up on your profile, with files numbered in the order to post them.' },
    { icon: 'MAIL', title: 'Image-heavy email campaigns', desc: 'Slice a long promotional design into strips so each part can link somewhere different, then copy the table code that stacks them in your template.' },
    { icon: 'MOBILE', title: 'Swipe carousels', desc: 'Split one panoramic image into 2 to 5 slides for a LinkedIn or Instagram carousel that scrolls as one continuous picture.' },
    { icon: 'CODE', title: 'Turning a mockup into web assets', desc: 'Cut a header, product row or illustration out of a full-page design at exact pixel positions, ready to drop into your HTML.' },
    { icon: 'IMAGE', title: 'Contact sheets and collages', desc: 'Separate the photos in a collage or a scanned contact sheet, using the gap setting to drop the white lines between them.' },
    { icon: 'DOC', title: 'Large prints on small paper', desc: 'Divide a poster into equal tiles you can print on A4 or Letter pages and tape together.' },
  ],
  faqs,
};

export default function ImageSlicerPage() {
  return (
    <div className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <div className={styles.toolSection}><ImageSlicerTool /></div>
      <AdSlot />
      <IndexOnly><SeoSection {...SEO} /></IndexOnly>
    </div>
  );
}
