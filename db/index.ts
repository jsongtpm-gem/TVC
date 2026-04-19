import Database from 'better-sqlite3'
import path from 'path'

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'tvc.db')

let _db: Database.Database | null = null

export function getDb(): Database.Database {
  if (_db) return _db
  _db = new Database(DB_PATH)
  _db.pragma('journal_mode = WAL')
  _db.pragma('foreign_keys = ON')
  initSchema(_db)
  return _db
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS content (
      id      INTEGER PRIMARY KEY AUTOINCREMENT,
      page    TEXT NOT NULL,
      section TEXT NOT NULL,
      value   TEXT,
      UNIQUE(page, section)
    );

    CREATE TABLE IF NOT EXISTS events (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT NOT NULL,
      date        TEXT NOT NULL,
      time        TEXT,
      location    TEXT,
      description TEXT,
      is_upcoming INTEGER DEFAULT 1,
      created_at  TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS blog_posts (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      title        TEXT NOT NULL,
      slug         TEXT NOT NULL UNIQUE,
      category     TEXT,
      excerpt      TEXT,
      body         TEXT,
      published_at TEXT DEFAULT CURRENT_TIMESTAMP,
      is_published INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      question   TEXT NOT NULL,
      answer     TEXT,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS board_members (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT NOT NULL,
      role       TEXT,
      bio        TEXT,
      sort_order INTEGER DEFAULT 0
    );
  `)

  // Add photo column if it doesn't exist yet (idempotent migration)
  const boardCols = (db.prepare('PRAGMA table_info(board_members)').all() as { name: string }[])
  if (!boardCols.find(c => c.name === 'photo')) {
    db.exec('ALTER TABLE board_members ADD COLUMN photo TEXT')
  }

  seedIfEmpty(db)
}

function seedIfEmpty(db: Database.Database) {
  const count = (db.prepare('SELECT COUNT(*) as c FROM content').get() as { c: number }).c
  if (count > 0) return

  // ── Content blocks ──────────────────────────────────────────────────────────
  const insertContent = db.prepare(
    'INSERT OR IGNORE INTO content (page, section, value) VALUES (?, ?, ?)'
  )

  // Home
  insertContent.run('home', 'hero_title',    'Welcome to the Toronto Vintners Club')
  insertContent.run('home', 'hero_subtitle', 'A community of passionate wine lovers exploring the world one bottle at a time.')
  insertContent.run('home', 'about_blurb',   'Since our founding, the Toronto Vintners Club has brought together enthusiasts, collectors, and connoisseurs to share a love of fine wine. Through monthly tastings, educational events, and spirited conversation, we celebrate the craft and culture of winemaking.')
  insertContent.run('home', 'cta_text',      'Become a Member')
  insertContent.run('home', 'cta_subtext',   'Join a community of discerning wine lovers in the heart of Toronto.')

  // About
  insertContent.run('about', 'hero_title',    'About the Toronto Vintners Club')
  insertContent.run('about', 'history_title', 'Our History')
  insertContent.run('about', 'history_body',  '<p>The Toronto Vintners Club was established by a small group of wine enthusiasts who wished to explore the world of wine in a structured, collegial setting. What began as informal gatherings in living rooms has grown into one of the city\'s most respected wine societies.</p><p>Over the decades, we have hosted hundreds of tastings spanning every major wine region in the world, welcomed guest speakers from prestigious estates, and forged lasting friendships over shared bottles.</p>')
  insertContent.run('about', 'mission_title', 'Our Mission')
  insertContent.run('about', 'mission_body',  '<p>To foster a deep appreciation of fine wine through education, tasting, and fellowship. We welcome members of all experience levels — from the curious newcomer to the seasoned collector — united by a genuine passion for wine.</p>')

  // Membership
  insertContent.run('membership', 'hero_title',      'Membership')
  insertContent.run('membership', 'intro',            '<p>Membership in the Toronto Vintners Club offers access to an exceptional calendar of wine tastings, educational seminars, and social events. Our members represent a wide range of backgrounds, united by curiosity and a love of fine wine.</p>')
  insertContent.run('membership', 'benefits_title',  'Member Benefits')
  insertContent.run('membership', 'benefits_body',   '<ul><li>Priority access to all monthly tastings and special events</li><li>Access to member-only wine purchasing opportunities</li><li>Annual wine cellar tour and harvest dinner</li><li>Subscription to our quarterly newsletter</li><li>Discounts at select Toronto wine shops and restaurants</li></ul>')
  insertContent.run('membership', 'tiers_title',     'Membership Tiers')
  insertContent.run('membership', 'tiers_body',      '<p>We offer individual and joint memberships. Annual dues are reviewed each year by the Board. Please contact us for current rates and availability.</p>')
  insertContent.run('membership', 'how_to_join',     '<p>Membership is open to any adult with a sincere interest in wine. Prospective members are encouraged to attend a tasting as a guest before applying. Applications are reviewed by the Membership Committee and approved by the Board of Directors.</p>')

  // FAQs
  insertContent.run('faqs', 'hero_title', 'Frequently Asked Questions')

  // Contact
  insertContent.run('contact', 'hero_title', 'Contact Us')
  insertContent.run('contact', 'address',    '218 Walmer Road, Toronto, ON M5R 3R7')
  insertContent.run('contact', 'phone',      '+1 (416) 209-1442')
  insertContent.run('contact', 'email',      'info@torontovintners.org')
  insertContent.run('contact', 'intro',      'We welcome your enquiries. Please reach out by email or telephone, and a member of our executive will respond promptly.')

  // Blog
  insertContent.run('blog', 'hero_title', 'News & Tastings')
  insertContent.run('blog', 'intro',      'Reflections, tasting notes, and updates from the Toronto Vintners Club.')

  // Events
  insertContent.run('events', 'hero_title', 'Events')
  insertContent.run('events', 'intro',      'Join us for our upcoming tastings, dinners, and wine education evenings.')

  // ── Events ──────────────────────────────────────────────────────────────────
  const insertEvent = db.prepare(
    `INSERT INTO events (title, date, time, location, description, is_upcoming) VALUES (?, ?, ?, ?, ?, ?)`
  )
  insertEvent.run(
    'Summer Tasting: Wines of Burgundy',
    '2026-06-15', '7:00 PM',
    'The University Club of Toronto, 380 University Ave',
    '<p>An evening devoted to the great wines of Burgundy, exploring both Côte de Nuits and Côte de Beaune. A selection of premier and grand cru bottles will be presented alongside commentary from our tasting committee.</p>',
    1
  )
  insertEvent.run(
    'Member Dinner & Bordeaux Retrospective',
    '2026-08-22', '6:30 PM',
    'The York Club, 135 St George St',
    '<p>Our annual member dinner pairs a three-course menu with a curated flight of aged Bordeaux. This year\'s theme focuses on the 2010 and 2015 vintages. Seating is limited — reserve early.</p>',
    1
  )
  insertEvent.run(
    'New World vs. Old World Blind Tasting',
    '2026-10-10', '7:30 PM',
    'The National Club, 303 Bay St',
    '<p>A spirited comparative tasting pitting classic European appellations against their New World counterparts. Members will taste blind and vote before the reveal. An educational and entertaining evening for all experience levels.</p>',
    1
  )

  // ── Blog posts ───────────────────────────────────────────────────────────────
  const insertPost = db.prepare(
    `INSERT INTO blog_posts (title, slug, category, excerpt, body, published_at) VALUES (?, ?, ?, ?, ?, ?)`
  )
  insertPost.run(
    'A Vertical Journey Through Barolo',
    'vertical-journey-barolo',
    'Tasting Notes',
    'At our spring tasting, members explored five vintages of a celebrated Barolo producer — a rare opportunity to trace the evolution of Nebbiolo across challenging and exceptional years alike.',
    '<p>Few experiences in wine rival a well-constructed vertical tasting. When the subject is Barolo — the "king of wines" from Piedmont — the exercise takes on particular gravity.</p><p>Over the course of an evening at the University Club, our group of twenty-two members sampled five consecutive vintages from a respected Serralunga d\'Alba producer. The results were illuminating.</p><p>The oldest wine in the flight, showing nearly fifteen years of age, had shed its tannins into an amber-tinged garnet; the nose spoke of dried rose petal, tar, and forest floor. Subsequent vintages traced the arc of the estate\'s evolving style, with the youngest wine — still a touch austere — showing promise of considerable future complexity.</p><p>Our tasting committee will publish full notes in the next quarterly newsletter.</p>',
    '2026-03-12'
  )
  insertPost.run(
    'Reflections on the 2023 Harvest in Burgundy',
    'harvest-2023-burgundy',
    'Region Focus',
    'Reports from the 2023 harvest suggest a vintage of uncommon quality in Burgundy. We examine what to expect from the upcoming releases.',
    '<p>The 2023 growing season in Burgundy defied early anxieties about heat and drought to deliver, by most accounts, a harvest of exceptional character. Producers in both the Côte de Nuits and Côte de Beaune have spoken with unusual enthusiasm about the quality of their fruit.</p><p>For white Burgundy, the vintage appears to offer the freshness and tension often sacrificed in warm years, achieved through well-timed picking. The reds, meanwhile, show concentration without over-extraction — a balance that winemakers in the region have long sought.</p><p>Members should watch for en primeur offerings from négociants and domaines alike. The Toronto Vintners Club will be organising a preview tasting of early releases in the autumn.</p>',
    '2026-01-28'
  )
  insertPost.run(
    'Getting to Know Ontario Wine Country',
    'ontario-wine-country',
    'Local Focus',
    'Our own backyard has more to offer than many members realise. A guide to visiting the Niagara Peninsula and Prince Edward County.',
    '<p>Ontario wine has come a long way. The Niagara Peninsula — with its distinctive mesoclimate moderated by Lake Ontario — has demonstrated a particular aptitude for Pinot Noir, Chardonnay, and the variety that first brought the region international attention: Vidal Ice Wine.</p><p>Further east, Prince Edward County has emerged as an exciting new appellation, with limestone-rich soils producing wines of notable minerality. The county\'s growing number of small producers make it an ideal destination for a weekend exploration.</p><p>The Club is planning a guided visit to select estates in both regions this coming September. Details will be circulated to members in due course.</p>',
    '2025-11-05'
  )

  // ── FAQs ─────────────────────────────────────────────────────────────────────
  const insertFaq = db.prepare(
    `INSERT INTO faqs (question, answer, sort_order) VALUES (?, ?, ?)`
  )
  insertFaq.run('How do I become a member?', '<p>Prospective members are encouraged to attend a tasting as a guest of an existing member. Following this introduction, you may submit a membership application to the Membership Committee. Applications are reviewed and approved by the Board of Directors.</p>', 1)
  insertFaq.run('How often does the club meet?', '<p>The Club typically holds monthly tasting events from September through June, along with a summer social and the annual member dinner. A full calendar is distributed to members at the start of each season.</p>', 2)
  insertFaq.run('Do I need to be an expert in wine to join?', '<p>Not at all. Our membership spans the full spectrum of experience, from enthusiastic beginners to seasoned collectors. What unites us is a genuine curiosity about wine and a pleasure in sharing it with others.</p>', 3)
  insertFaq.run('What is the annual membership fee?', '<p>Annual dues are set by the Board of Directors and reviewed each year. Please contact us directly for current rates and information about the application process.</p>', 4)
  insertFaq.run('Are guests permitted at events?', '<p>Members may bring guests to selected events where capacity allows. Guest attendance is subject to advance notice and the event\'s availability. Please contact the Club secretary to confirm guest policy for a specific event.</p>', 5)

  // ── Board members ─────────────────────────────────────────────────────────────
  const insertBoard = db.prepare(
    `INSERT INTO board_members (name, role, bio, sort_order) VALUES (?, ?, ?, ?)`
  )
  insertBoard.run('[Name]', 'Board President', '<p>Placeholder — please update via the Admin panel.</p>', 1)
  insertBoard.run('[Name]', 'Vice-President', '<p>Placeholder — please update via the Admin panel.</p>', 2)
  insertBoard.run('[Name]', 'Secretary', '<p>Placeholder — please update via the Admin panel.</p>', 3)
  insertBoard.run('[Name]', 'Treasurer', '<p>Placeholder — please update via the Admin panel.</p>', 4)
}
