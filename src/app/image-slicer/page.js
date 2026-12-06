import ImageSlicerTool from '@/components/ImageSlicerTool';
import SeoSection from '@/components/SeoSection';
import IndexOnly from '@/components/SeoSection/IndexOnly';
import AdSlot from '@/components/AdSlot';
import styles from '../tool-page.module.css';

const OG_IMAGE = 'https://webdevpuneet.com/images/image-slicer.png';
const URL = 'https://webdevpuneet.com/image-slicer/';

// Live since 2026-12-06 (test mode 2026-12-05). Set false to noindex the page again.
const INDEXABLE = true;

const howToSteps = [
  { title: 'Open your image', text: 'Click Upload image, drop a file onto the dark workspace or paste a screenshot with Ctrl+V. JPG, PNG, WebP, GIF and BMP all work, at any size your browser can open. The picture fits itself to the screen and its width and height in pixels show in the left panel. Try a sample image loads a 1200 × 1200 test picture if you just want to see how it works.' },
  { title: 'Choose a quick preset, or drag your own cuts', text: 'For the everyday jobs, one click is enough: 2 columns splits an image in half down the middle, 2 rows splits it top and bottom, 3 × 3 makes nine equal tiles, and the Instagram grid and Swipe carousel buttons set up a profile grid or a seamless carousel. For anything else, it works like Photoshop: press on the top ruler and drag down to place a horizontal cut line that follows your pointer, or press on the left ruler and drag right for a vertical one. Quicker still, rest the mouse on the spot you want to cut: a small + appears, and clicking it lets you choose a horizontal cut, a vertical cut or both right there. On a phone, tap the image to get the same choice.' },
  { title: 'Put each cut exactly where it belongs', text: 'A label beside the pointer shows the position in pixels while you drag, and guides snap to the centre of the image. Every guide is also listed in the left panel, where you can type an exact number, and a selected guide moves one pixel per arrow-key press, or ten with Shift. To remove a guide, drag it back onto a ruler, double-click it or press Delete. Undo and Redo cover every change.' },
  { title: 'Cut long images into strips', text: 'For long screenshots, webtoon pages and email banners, type a height under Cut every N pixels and press Rows. A 1080 × 6000 screenshot cut every 1920 px gives three full phone-screen pages and a shorter last one. Columns does the same across the width.' },
  { title: 'Leave out borders between pictures', text: 'If the image is a collage, a contact sheet or a sprite sheet with spacing between the frames, set Gap X and Gap Y to the width of that spacing in pixels and apply the grid. The gap is cut out at every guide, shown as red stripes, so each slice holds only the picture.' },
  { title: 'Check the sizes and download', text: 'Each piece shows its number and its width × height on the canvas. Press View & download at the top right to see every slice in a popup, download any one of them or Download all as a ZIP. Pick PNG, JPEG or WebP and how the files are named before you download.' },
];

const faqs = [
  { q: 'How do I split an image in half?', a: 'Open the image and press 2 columns to cut it into a left and a right half, or 2 rows for a top and a bottom half. Then press View & download and save both halves or the ZIP. If the halves should not be exactly equal, for example a scanned book spread where the spine is off-centre, drag the guide onto the spine instead of using the preset.' },
  { q: 'How do I split an image into equal parts?', a: 'Type the number of columns and rows under Equal grid and press Apply, or use a preset such as 2 × 2, 3 × 3 or 4 × 4. When the width does not divide evenly, the spare pixel goes to some of the pieces, so a 1000 px wide image in 3 columns gives slices of 333, 334 and 333 px. No pixels are lost or stretched.' },
  { q: 'How is this different from other online image splitters?', a: 'Most free splitters only cut an image into an equal grid. This one does that too, but it also lets you place every cut yourself: Photoshop-style guides pulled from the rulers, exact pixel positions you can type or nudge, and a hover + that adds a cut at any point. It covers jobs a plain grid cannot, such as strips of a fixed height for long screenshots and emails, gaps between collage photos or sprite frames, Instagram tiles numbered in posting order and HTML table code for sliced emails. Everything runs in your browser, so there is no upload, no sign-up and no watermark.' },
  { q: 'Do the guides work like Photoshop guides?', a: 'Yes. Press on the top ruler and drag down to pull out a horizontal guide, or press on the left ruler and drag right for a vertical one. The line follows your pointer, shows its pixel position as you move, and snaps to the centre of the image. Drag a guide to move it, drop it back onto either ruler to delete it, and use Ctrl+Z to undo. The difference from Photoshop is the result: every area between the guides is saved as its own image, so there is no separate slice tool to set up.' },
  { q: 'What is the + that appears when I hover over the image?', a: 'It is a shortcut for adding a cut line. When the mouse rests on the image for a moment, a small see-through + appears at that spot. Click it to choose Horizontal cut, Vertical cut or Both, each shown with its exact pixel position; hovering a choice draws a dashed preview line first. Move the mouse away or press Esc to dismiss it. Cuts added this way can be moved, typed in or undone like any other guide.' },
  { q: 'How do I cut an image at an exact pixel position?', a: 'Type the position into the box next to Add vertical or Add horizontal and press the button. You can also rest the mouse on the spot and click the + that appears, which shows the exact X and Y before you choose a cut, or drag a guide close to the spot and then edit its number in the Guides list, or select it and nudge it with the arrow keys. The canvas shows the size of every piece, so you can confirm that a strip is exactly the width you need.' },
  { q: 'How do I make a 3 × 3 Instagram grid post?', a: 'Press 3 × 3 under Instagram grid (or 3 × 1 and 3 × 2 for one or two rows). The file names switch to posting order, so post-01 is the bottom-right tile: Instagram shows the newest post first, so upload post-01 first and the top-left tile last. Instagram\'s profile grid shows each post as a portrait crop, so keep faces and text away from the left and right edges of every tile and check the grid on your profile after posting.' },
  { q: 'How do I make a seamless Instagram or LinkedIn carousel?', a: 'Design one wide image that is several slides wide, for example 3240 × 1350 px for three 1080 × 1350 slides, then press 3 slides under Swipe carousel. Each slide comes out at the same size and the picture continues from one slide to the next when people swipe. Download all and upload the files in the order of their numbers.' },
  { q: 'How do I split a long screenshot into pages?', a: 'Enter the page height under Cut every N pixels and press Rows. For a phone screenshot that is 1080 px wide, 1920 cuts it into screen-sized pages that fit an Instagram story; for a document, use the height of one page. The last piece holds whatever is left over, so it can be shorter.' },
  { q: 'Can I split a sprite sheet or tileset?', a: 'Yes, when the sprites sit on a regular grid. Enter the number of columns and rows in the sheet and press Apply grid; if there is spacing between frames, set the gap to that spacing first. Name the files Numbered left to right to get frames in order. Sheets with an outer margin or irregular frame sizes need guides placed by hand.' },
  { q: 'How do I print a large image across several sheets of paper?', a: 'Split it into as many tiles as you want pages, for example 2 × 2 for a poster made of four sheets, then print each tile to fill one page. Use PNG to keep full quality. Most printers leave a small white margin, so trim the edges before you tape the pages together.' },
  { q: 'How do I slice an image for an HTML email?', a: 'Cut the design into strips with Cut every N pixels or with your own guides, so that each button or offer is its own piece. Open View & download, expand HTML table for a sliced email, set the path where the images will be hosted and copy the code. Wrap any image in a link to make that part clickable, and keep some real text in the email, because many inboxes hide images until the reader allows them.' },
  { q: 'What is the gap setting for?', a: 'It removes that many pixels at every guide. Use it to separate the photos in a collage or a contact sheet that has white lines between them, or frames in a sprite sheet with spacing. The removed areas show as red stripes on the canvas, and the slices contain only the pictures.' },
  { q: 'Which format should I download in?', a: 'Same as original keeps JPG as JPG and PNG as PNG. Use PNG for screenshots, text, pixel art and anything with transparency, JPEG for photos where file size matters, and WebP for the smallest files on a website. GIF and BMP files are saved as PNG. JPEG has no transparency, so transparent areas turn white.' },
  { q: 'Will the slices lose quality?', a: 'The pixels are copied exactly, with no resizing. PNG output is lossless. JPEG and WebP are compressed again when they are saved, and the quality slider controls how much; at 90 percent or above the difference is very hard to see. To make the files smaller afterwards, run them through the Image Compressor.' },
  { q: 'Does it work on a phone?', a: 'Yes. It runs in Safari and Chrome on iPhone and Android: tap Upload image to pick a photo, use the presets, tap the image where you want a cut and choose horizontal, vertical or both, or drag guides out of the rulers with your finger. Downloads go to your Files or Downloads folder. For fine work with many guides, a computer with a mouse is easier.' },
  { q: 'Is my image uploaded anywhere?', a: 'No. The image is opened, cut and saved inside your browser, and the ZIP is built on your device as well. Nothing is sent to a server, there is no sign-up and no watermark, so it is safe for client work, private photos and unpublished designs.' },
  { q: 'Is there a size or slice limit?', a: 'The tool sets no file size limit, and an image can have up to 200 strips from Cut every N pixels or a grid of up to 100 × 100. Very large images, such as 15,000 px scans, depend on your device\'s memory, and phones reach their limit sooner than computers. If a download fails, try fewer or smaller pieces.' },
];

export const metadata = {
  title: 'Image Slicer: Split an Image into a Grid or Exact Pieces',
  description: 'Split an image in half, into a 3 × 3 Instagram grid, carousel slides or strips. Drag cut lines from the rulers and download every piece as a ZIP. Free.',
  authors: [{ name: 'Puneet Sharma', url: 'https://www.webdevpuneet.com/' }],
  robots: { index: INDEXABLE, follow: true },
  alternates: { canonical: URL },
  icons: { icon: '/icons/image-slicer.svg', shortcut: '/icons/image-slicer.svg' },
  openGraph: {
    type: 'website', url: URL, siteName: 'webdevpuneet.com',
    title: 'Image Slicer: Split an Image into a Grid or Exact Pieces',
    description: 'Split an image in half, into an Instagram grid, carousel slides or strips. Drag cut lines from the rulers and download a ZIP. Free, nothing uploaded.',
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'Image Slicer by webdevpuneet.com' }],
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image', site: '@webdevpuneet',
    title: 'Image Slicer: Split an Image into a Grid or Exact Pieces',
    description: 'Split an image in half, into an Instagram grid, carousel slides or strips, then download a ZIP. Free, in your browser.',
    images: [OG_IMAGE],
  },
};

const faqSchema = {
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};

const howToSchema = {
  '@context': 'https://schema.org', '@type': 'HowTo',
  name: 'How to split an image into a grid or pieces',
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
  description: 'Free online image splitter. Split an image in half, into an equal grid, an Instagram grid, carousel slides or fixed-height strips, or drag cut lines from the rulers to any pixel, then download every piece as a ZIP. Runs in the browser, nothing is uploaded.',
  featureList: [
    'Split an image in half, into equal columns, rows or a grid',
    'Photoshop-style guides dragged from the rulers',
    'Hover-to-add cut lines at any point of the image',
    'Exact pixel positions and arrow-key nudging',
    'Equal grid with optional gaps',
    'Instagram grid and carousel presets',
    'Cut every N pixels for long screenshots and email banners',
    'Gap removal for collages and sprite sheets',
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
  title: 'Image Slicer: Split an Image into a Grid, Halves, Strips or Exact Pieces',
  about: {
    title: 'One Image Splitter for Every Kind of Cut',
    description: `People need to split an image for very different reasons. A social media manager wants a 3 × 3 Instagram grid or a carousel that flows from slide to slide. An email designer needs a long banner cut into strips so each offer can link somewhere different. A developer wants a header or icon cut out of a mockup at exact pixels, or a sprite sheet broken into frames. Someone else just needs a scanned book spread split into two pages, or a poster divided into tiles for printing.

This tool handles all of them in one place. The common splits take one click: **in half**, **equal columns or rows**, **any grid up to 100 × 100**, **Instagram grids** of 3, 6 or 9 tiles and **carousels** of 2 to 5 slides. Long images such as screenshots and webtoon pages can be **cut every N pixels** into strips of the same height.

**Cuts that go exactly where you want, with Photoshop-style guides.** When an equal grid is not right, use the rulers the way you would in Photoshop: press on the top ruler and drag down, and a horizontal cut line follows your pointer until you let go; drag right from the left ruler for a vertical one. Drop a guide back onto a ruler to delete it. Or skip the rulers: rest the mouse anywhere on the image and click the small + that appears to add a horizontal cut, a vertical cut or both at that exact point, with a dashed preview before you commit. A label shows the pixel position while you drag, every guide can be typed in or nudged one pixel at a time, and each piece shows its size on the canvas, so you can check that a strip is exactly 600 px wide before you download.

**Clean pieces from collages and sprite sheets.** The gap setting cuts away the white lines between photos in a collage or the spacing between frames in a sprite sheet, so each piece contains only the picture.

**Files ready to post or publish.** Download one piece or all of them as a ZIP, in PNG, JPEG or WebP. Files can be named by row and column, numbered in reading order, or numbered in Instagram posting order so the grid comes out right. For sliced emails there is HTML table code that puts the pieces back together.

The image is cut inside your browser and never uploaded, with no sign-up and no watermark. To make the pieces smaller afterwards, use the [Image Compressor](/image-compressor/); to crop or resize the whole picture first, open it in the [Image Editor](/image-editor/).`,
  },
  features: [
    '**One-click splits** - in half, 2 or 3 columns or rows, 2 × 2, 3 × 3 and 4 × 4',
    '**Instagram grid presets** - 3 × 1, 3 × 2 and 3 × 3, with files numbered in posting order',
    '**Seamless carousel presets** - 2 to 5 equal slides from one wide image',
    '**Photoshop-style ruler guides** - drag down from the top ruler for a horizontal cut, right from the left ruler for a vertical cut, and back onto a ruler to delete',
    '**Hover-to-add cuts** - rest the mouse on the image, click the + and pick Horizontal, Vertical or Both, with a dashed preview first',
    '**Pixel-exact cuts** - live position while dragging, typed positions, arrow-key nudging and centre snap',
    '**Cut every N pixels** - split long screenshots, webtoon pages and email banners into strips',
    '**Equal grid up to 100 × 100** - for tiles, sprite sheets and printable posters',
    '**Gap removal** - cut away the borders between photos in a collage or frames in a sprite sheet',
    '**Sizes on the canvas** - every piece shows its number and width × height',
    '**View & download popup** - preview every slice, save one or download all as a ZIP',
    '**PNG, JPEG or WebP** - keep the original format or convert, with a quality setting',
    '**Email HTML table** - copy code that reassembles the slices in an email template',
    '**Undo and redo** - step back through every guide and gap change',
    '**Private and free** - nothing is uploaded, no sign-up, no watermark; paste with Ctrl+V or drop a file',
  ],
  howToUse: { type: 'steps', items: howToSteps },
  useCases: [
    { icon: 'TABLE', title: 'Instagram grid posts', desc: 'Turn one wide or square artwork into 3, 6 or 9 posts that join into a single picture on your profile. Files are numbered in the order to post them, so the grid does not come out scrambled.' },
    { icon: 'MOBILE', title: 'Seamless swipe carousels', desc: 'Split a panoramic photo or a long infographic into 2 to 5 equal slides for Instagram or LinkedIn, so the picture continues as people swipe.' },
    { icon: 'MAIL', title: 'Sliced HTML emails', desc: 'Cut a promotional design into strips so each button and offer is its own image, then copy the table code that stacks them in your email template and wrap each piece in its own link.' },
    { icon: 'CODE', title: 'Web assets from a mockup', desc: 'Cut a hero image, a product row or a set of icons out of a full-page design at exact pixel positions, ready to use in your HTML or CSS.' },
    { icon: 'GAME', title: 'Sprite sheets and tilesets', desc: 'Break a sprite sheet or a game tileset into individual frames or tiles, using the gap setting when there is spacing between them.' },
    { icon: 'SCAN', title: 'Long screenshots and scanned spreads', desc: 'Split a scrolling screenshot or a webtoon page into screen-sized pages, or cut a scanned two-page book spread down the spine into separate pages.' },
    { icon: 'IMAGE', title: 'Collages and contact sheets', desc: 'Separate the photos in a collage, a contact sheet or a scanned page of prints, dropping the white borders between them.' },
    { icon: 'DOC', title: 'Posters on ordinary paper', desc: 'Divide a large image into equal tiles, print each one on A4 or Letter paper and tape them together into a poster or a classroom display.' },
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
