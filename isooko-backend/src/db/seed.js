const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const seed = async () => {
  try {
    console.log('🌱 Seeding database...');
    const hashedPassword = await bcrypt.hash('Admin@123', 12);

    const adminRes = await pool.query(
      `INSERT INTO users (username, email, password_hash, full_name, avatar_url, bio, role, is_active, is_verified)
       VALUES ($1,$2,$3,$4,$5,$6,'admin',true,true)
       ON CONFLICT (email) DO UPDATE SET role='admin', is_active=true RETURNING id`,
      ['admin', 'admin@isooko.com', hashedPassword, 'Isooko Admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', 'Chief Editor at Isooko News Hub']
    );
    const adminId = adminRes.rows[0].id;

    const editorRes = await pool.query(
      `INSERT INTO users (username, email, password_hash, full_name, avatar_url, bio, role, is_active, is_verified)
       VALUES ($1,$2,$3,$4,$5,$6,'author',true,true)
       ON CONFLICT (email) DO UPDATE SET role='author' RETURNING id`,
      ['sarah_reporter', 'sarah@isooko.com', hashedPassword, 'Sarah Johnson', 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah', 'Senior Technology Reporter']
    );
    const editorId = editorRes.rows[0].id;

    const reporter2Res = await pool.query(
      `INSERT INTO users (username, email, password_hash, full_name, avatar_url, bio, role, is_active, is_verified)
       VALUES ($1,$2,$3,$4,$5,$6,'author',true,true)
       ON CONFLICT (email) DO UPDATE SET role='author' RETURNING id`,
      ['james_world', 'james@isooko.com', hashedPassword, 'James Mwangi', 'https://api.dicebear.com/7.x/avataaars/svg?seed=james', 'World Affairs Correspondent']
    );
    const reporter2Id = reporter2Res.rows[0].id;

    const reporter3Res = await pool.query(
      `INSERT INTO users (username, email, password_hash, full_name, avatar_url, bio, role, is_active, is_verified)
       VALUES ($1,$2,$3,$4,$5,$6,'author',true,true)
       ON CONFLICT (email) DO UPDATE SET role='author' RETURNING id`,
      ['amina_culture', 'amina@isooko.com', hashedPassword, 'Amina Osei', 'https://api.dicebear.com/7.x/avataaars/svg?seed=amina', 'Culture & Lifestyle Editor']
    );
    const reporter3Id = reporter3Res.rows[0].id;

    const categories = [
      { name: 'Politics',       slug: 'politics',       description: 'Political news, elections, and governance', icon: '🏛️', color: '#1a3a6b', sort: 0 },
      { name: 'World',          slug: 'world',           description: 'Global news and international affairs',     icon: '🌍', color: '#1e4d8c', sort: 1 },
      { name: 'Business',       slug: 'business',        description: 'Economy, markets, and business insights',   icon: '📊', color: '#0369a1', sort: 2 },
      { name: 'Technology',     slug: 'technology',      description: 'Tech innovations, gadgets, and AI',         icon: '💻', color: '#1d4ed8', sort: 3 },
      { name: 'Sports',         slug: 'sports',          description: 'Sports news, scores, and highlights',       icon: '⚽', color: '#0891b2', sort: 4 },
      { name: 'Entertainment',  slug: 'entertainment',   description: 'Movies, music, and celebrity news',         icon: '🎬', color: '#4338ca', sort: 5 },
      { name: 'Health',         slug: 'health',          description: 'Health, wellness, and medical breakthroughs', icon: '🏥', color: '#0e7490', sort: 6 },
      { name: 'Science',        slug: 'science',         description: 'Scientific discoveries and research',       icon: '🔬', color: '#0284c7', sort: 7 },
      { name: 'Education',      slug: 'education',       description: 'Education news, learning, and academia',    icon: '🎓', color: '#1e40af', sort: 8 },
      { name: 'Environment',    slug: 'environment',     description: 'Climate, nature, and sustainability',       icon: '🌿', color: '#065f46', sort: 9 },
      { name: 'Culture',        slug: 'culture',         description: 'Art, culture, heritage, and society',      icon: '🎭', color: '#5b21b6', sort: 10 },
      { name: 'Travel',         slug: 'travel',          description: 'Travel destinations, tips, and adventures', icon: '✈️', color: '#0c4a6e', sort: 11 },
    ];

    const catIds = {};
    for (const cat of categories) {
      const res = await pool.query(
        `INSERT INTO categories (name, slug, description, icon, color, is_active, sort_order)
         VALUES ($1,$2,$3,$4,$5,true,$6)
         ON CONFLICT (slug) DO UPDATE SET name=$1, description=$3, icon=$4, color=$5, sort_order=$6 RETURNING id`,
        [cat.name, cat.slug, cat.description, cat.icon, cat.color, cat.sort]
      );
      catIds[cat.slug] = res.rows[0].id;
    }
    console.log('✅ 12 categories seeded');

    const articles = [
      /* ── POLITICS ── */
      {
        title: 'East Africa Elections: Tanzania Sees Record Voter Turnout',
        slug: 'tanzania-elections-record-voter-turnout',
        subtitle: 'Democracy celebrates as 78% of eligible voters cast ballots in historic poll',
        content: `<p>Tanzania has recorded a historic voter turnout of 78% in its general elections, the highest since multiparty elections were introduced in 1995. Election officials, international observers, and democracy advocates are celebrating what they call a powerful affirmation of democratic values across East Africa.</p><p>The results came after an intensive campaign season marked by record civic engagement. The ruling party maintained its position, but the opposition made unprecedented gains in urban constituencies, signaling a maturing democratic landscape.</p><p>"Today Tanzania showed the world what democracy looks like when citizens believe their votes count," said the Chairman of the Electoral Commission. International observers from the African Union and the European Union declared the elections free, fair, and credible.</p><p>Youth participation was a defining story of this election cycle, with first-time voters aged 18-25 making up 34% of the electorate. Mobile-based voter education campaigns reached over 12 million citizens in the months leading up to polling day.</p>`,
        excerpt: "Tanzania records 78% voter turnout in general elections, celebrated as the country's greatest democratic moment.",
        featured_image: 'https://images.unsplash.com/photo-1541872705-1f73c6400ec9?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1541872705-1f73c6400ec9?w=600&h=400&fit=crop',
        category_slug: 'politics', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 6700, author_id: 'reporter2',
      },
      {
        title: 'African Union Summit Adopts Landmark Free Trade Agreement',
        slug: 'au-summit-afcfta-expansion-2026',
        subtitle: 'AfCFTA expansion brings 8 more nations into the continent-wide trading bloc',
        content: `<p>In a historic expansion of the African Continental Free Trade Area, the African Union summit in Addis Ababa welcomed eight additional member states into the trading agreement, bringing the total to 54 of 55 AU member nations. The expansion is expected to add $320 billion to intra-African trade annually by 2030.</p><p>The summit also approved the AU's Digital Trade Protocol, a groundbreaking framework that will harmonize e-commerce regulations across member states and create a continent-wide digital market accessible to over 1.4 billion people.</p>`,
        excerpt: 'AfCFTA expansion at AU Summit brings 54 nations into the trading bloc, unlocking $320 billion in annual trade potential.',
        featured_image: 'https://images.unsplash.com/photo-1517935706615-2717063c2225?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1517935706615-2717063c2225?w=600&h=400&fit=crop',
        category_slug: 'politics', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 4100, author_id: 'reporter2',
      },
      {
        title: 'UN Security Council Votes to Expand Peacekeeping Mission in Sahel',
        slug: 'un-security-council-sahel-peacekeeping-2026',
        subtitle: 'Resolution passes 13-0 as violence in Burkina Faso and Mali intensifies',
        content: `<p>The United Nations Security Council has unanimously expanded its peacekeeping mission in the Sahel region with a landmark resolution that authorizes an additional 8,000 troops and a $1.2 billion funding package. The vote, 13-0 with two abstentions, reflects growing international concern about the deteriorating security situation across Burkina Faso, Mali, and Niger.</p><p>The expanded mission will focus on protecting civilians, securing humanitarian corridors, and training local security forces. The resolution also mandates a new counter-terrorism cooperation framework between the UN and the G5 Sahel nations.</p>`,
        excerpt: 'UN Security Council expands Sahel peacekeeping with 8,000 additional troops and $1.2 billion as violence escalates.',
        featured_image: 'https://images.unsplash.com/photo-1590736969596-f35c30cacc1f?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1590736969596-f35c30cacc1f?w=600&h=400&fit=crop',
        category_slug: 'politics', is_featured: false, is_breaking: true, is_trending: false, is_pinned: false, view_count: 5200, author_id: 'admin',
      },

      /* ── WORLD ── */
      {
        title: 'Global Leaders Gather for Historic Climate Summit in Nairobi',
        slug: 'global-climate-summit-nairobi-2026',
        subtitle: 'World powers pledge unprecedented funding for renewable energy transition',
        content: `<p>World leaders from over 180 countries have converged on Nairobi for what experts are calling the most consequential climate conference in history. The three-day summit, hosted by Kenya's President, has already produced several landmark agreements.</p><p>The United States, European Union, China, and India — collectively responsible for over 60% of global carbon emissions — have jointly committed to achieving net-zero emissions by 2045, five years ahead of previous targets.</p><p>"This is not just a moment in history, it is a turning point," said UN Secretary-General during the opening ceremony. "The decisions made here in Nairobi will determine the kind of planet our grandchildren inherit."</p><p>The summit has also announced a $500 billion Green Transition Fund, specifically designed to help developing nations shift away from fossil fuels without sacrificing economic growth.</p>`,
        excerpt: 'World powers pledge unprecedented funding for renewable energy as historic climate agreements are signed in Nairobi.',
        featured_image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&h=400&fit=crop',
        category_slug: 'world', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 15420, author_id: 'reporter2',
      },
      {
        title: "Rwanda's Kigali Named World's Most Livable City for Third Consecutive Year",
        slug: 'kigali-worlds-most-livable-city-third-year',
        subtitle: 'African city beats Singapore and Vienna in global quality of life ranking',
        content: `<p>Kigali, Rwanda's capital, has been named the world's most livable city for the third consecutive year in the Economist Intelligence Unit's Global Liveability Index, beating perennial favorites like Vienna, Singapore, and Copenhagen. The ranking reflects Kigali's extraordinary transformation over the past two decades — from a city scarred by tragedy to a model of urban planning, safety, and green development.</p><p>The city scored near-perfect marks in stability, infrastructure, education, and environment. Its car-free days, extensive green spaces, and ultra-clean streets have become the stuff of urban planning textbooks worldwide.</p>`,
        excerpt: "Kigali tops the global liveability index for a third straight year, beating Singapore and Vienna in every measured category.",
        featured_image: 'https://images.unsplash.com/photo-1562699560-144e5c8f80b4?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1562699560-144e5c8f80b4?w=600&h=400&fit=crop',
        category_slug: 'world', is_featured: false, is_breaking: false, is_trending: true, is_pinned: false, view_count: 4200, author_id: 'reporter2',
      },
      {
        title: 'India Becomes World\'s Largest Economy, Surpassing United States',
        slug: 'india-worlds-largest-economy-2026',
        subtitle: 'IMF confirms India GDP reaches $32.7 trillion in purchasing power parity terms',
        content: `<p>In a seismic shift in the global economic order, India has officially become the world's largest economy in purchasing power parity terms, surpassing the United States for the first time. The International Monetary Fund confirmed the milestone, citing India's extraordinary 9.2% GDP growth rate sustained over three consecutive years.</p><p>The achievement marks a historic reversal: just 30 years ago, India's economy was one-tenth the size of America's. The ascent has been powered by a booming technology sector, a demographic dividend of 600 million working-age citizens, and massive infrastructure investment under the government's "Viksit Bharat" (Developed India) initiative.</p>`,
        excerpt: "IMF confirms India has surpassed the United States to become the world's largest economy in purchasing power parity terms.",
        featured_image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&h=400&fit=crop',
        category_slug: 'world', is_featured: true, is_breaking: true, is_trending: true, is_pinned: true, view_count: 28500, author_id: 'admin',
      },

      /* ── BUSINESS ── */
      {
        title: 'Global Stock Markets Surge to Record Highs on Inflation Data',
        slug: 'global-stock-markets-record-highs-inflation',
        subtitle: "S&P 500 breaks 6,000 barrier as Fed signals end of rate hike cycle",
        content: `<p>Global financial markets erupted in celebration on Wednesday as better-than-expected inflation data and a surprise Federal Reserve statement sent stock indices to all-time highs. The S&P 500 crossed the historic 6,000-point barrier for the first time in its history, while European and Asian markets also posted significant gains.</p><p>The catalyst was a U.S. Consumer Price Index report showing inflation falling to 2.1% annually — dangerously close to the Fed's 2% target and well below economists' expectations of 2.8%. The Fed's accompanying statement hinted strongly at rate cuts beginning in September.</p>`,
        excerpt: "S&P 500 surpasses 6,000 points for the first time as inflation cools and the Federal Reserve signals imminent rate cuts.",
        featured_image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=400&fit=crop',
        category_slug: 'business', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 8750, author_id: 'admin',
      },
      {
        title: "Kenya's Silicon Savannah Attracts $2 Billion in Foreign Tech Investment",
        slug: 'kenya-silicon-savannah-2-billion-investment',
        subtitle: "Nairobi emerges as Africa's premier tech hub with record foreign direct investment",
        content: `<p>Nairobi's technology ecosystem, long celebrated as Africa's "Silicon Savannah," has attracted a record $2 billion in foreign direct investment in the first half of this year alone. Major investors include Microsoft, which announced a $200 million African AI research center in Nairobi, and Google, which is expanding its existing office by 300%.</p><p>Homegrown unicorns like M-Pesa's parent company Safaricom and agritech startup Apollo Agriculture are raising capital at valuations that would have been unthinkable five years ago. The Nairobi Securities Exchange has also seen a 40% increase in listings.</p>`,
        excerpt: "Kenya attracts $2 billion in tech investment in six months as Microsoft, Google, and global VCs bet big on Africa's digital future.",
        featured_image: 'https://images.unsplash.com/photo-1611348586804-61bf6c080437?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1611348586804-61bf6c080437?w=600&h=400&fit=crop',
        category_slug: 'business', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 7600, author_id: 'reporter2',
      },
      {
        title: 'OPEC+ Cuts Oil Production; Fuel Prices Expected to Rise 15%',
        slug: 'opec-plus-production-cuts-fuel-prices-2026',
        subtitle: 'Alliance agrees to 2 million barrel-per-day reduction starting next quarter',
        content: `<p>OPEC+ has agreed to cut oil production by 2 million barrels per day in its most significant coordinated reduction since the COVID-19 pandemic. The decision, reached after a contentious 14-hour meeting in Vienna, is expected to push global fuel prices up by an estimated 15% over the coming quarter.</p><p>The cut reflects concern among member nations about oversupply from non-OPEC producers, particularly the surge in U.S. shale output. Saudi Arabia, which pushed hardest for the reduction, will shoulder the largest share, cutting 500,000 barrels per day unilaterally.</p>`,
        excerpt: 'OPEC+ cuts 2 million barrels/day in production, setting the stage for a 15% rise in global fuel prices next quarter.',
        featured_image: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=600&h=400&fit=crop',
        category_slug: 'business', is_featured: false, is_breaking: true, is_trending: true, is_pinned: false, view_count: 11200, author_id: 'editor',
      },

      /* ── TECHNOLOGY ── */
      {
        title: 'OpenAI Unveils GPT-5: The Most Powerful AI Model Ever Built',
        slug: 'openai-gpt5-most-powerful-ai-model',
        subtitle: 'New model demonstrates human-level reasoning across science, law, and medicine',
        content: `<p>OpenAI has officially unveiled GPT-5, its most capable artificial intelligence model to date, marking what many experts are calling a watershed moment in the history of artificial intelligence. The new model demonstrates performance that rivals human experts across a broad range of complex domains.</p><p>In benchmark tests, GPT-5 achieved scores equivalent to top-percentile human performance in medical licensing exams, bar examinations, and advanced scientific reasoning tasks. Perhaps most remarkably, the model demonstrated genuine multi-step reasoning capabilities that previous systems had struggled with.</p><p>"GPT-5 doesn't just retrieve information — it reasons, plans, and creates solutions to problems it has never encountered before," said OpenAI's CEO in a live demonstration. "This changes the fundamental nature of how humans and AI collaborate."</p>`,
        excerpt: "OpenAI's latest model achieves expert-level performance in medicine, law, and science, reshaping the future of human-AI collaboration.",
        featured_image: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=600&h=400&fit=crop',
        category_slug: 'technology', is_featured: true, is_breaking: true, is_trending: true, is_pinned: true, view_count: 32100, author_id: 'editor',
      },
      {
        title: 'Apple Vision Pro 2: The Future of Spatial Computing Has Arrived',
        slug: 'apple-vision-pro-2-spatial-computing-future',
        subtitle: 'Second-generation headset is thinner, cheaper, and far more powerful',
        content: `<p>Apple has unveiled the Vision Pro 2, the successor to its groundbreaking mixed reality headset, addressing nearly every criticism of the original while pushing the boundaries of what is possible in spatial computing. The new device is 40% lighter and starts at $2,499 — a full $1,000 less than its predecessor.</p><p>Battery life has been extended to six hours of continuous use, up from the original's two hours. The new display system offers 50% higher resolution with a wider field of view, while the new M4 chip delivers twice the computational power.</p>`,
        excerpt: "Apple's Vision Pro 2 is 40% lighter, 6 hours battery life, and $1,000 cheaper — the spatial computing era begins in earnest.",
        featured_image: 'https://images.unsplash.com/photo-1695048133142-1a20484429be?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1695048133142-1a20484429be?w=600&h=400&fit=crop',
        category_slug: 'technology', is_featured: false, is_breaking: false, is_trending: true, is_pinned: false, view_count: 14200, author_id: 'editor',
      },
      {
        title: "Africa's First Homegrown Smartphone Rolls Off Production Line in Rwanda",
        slug: 'africa-homegrown-smartphone-rwanda-mara',
        subtitle: 'Mara X3 manufactured entirely in Kigali challenges global tech giants',
        content: `<p>Rwanda's Mara Phones has unveiled its X3 — the first smartphone designed, engineered, and manufactured entirely on African soil. Assembled at the company's state-of-the-art factory in Kigali, the device signals a new era for African manufacturing ambition and technological self-sufficiency.</p><p>The X3 features a 6.5-inch OLED display, a locally-developed Mara OS built on Android, and hardware optimized for African connectivity challenges including robust 4G performance in rural areas with weak signals. Priced at $180, it is designed to be accessible to the African middle class.</p>`,
        excerpt: "Rwanda's Mara Phones launches the X3 — Africa's first fully locally-made smartphone — taking on global giants with local ingenuity.",
        featured_image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=400&fit=crop',
        category_slug: 'technology', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 8900, author_id: 'reporter2',
      },

      /* ── SPORTS ── */
      {
        title: 'Africa Cup of Nations: Nigeria Advances to Semi-Finals in Dramatic Penalty Shootout',
        slug: 'afcon-nigeria-semi-finals-penalty-shootout',
        subtitle: 'Super Eagles edge Egypt 5-4 on penalties in a match for the ages',
        content: `<p>The Africa Cup of Nations quarter-final between Nigeria and Egypt descended into complete chaos, drama, and ultimately euphoria for Nigerian fans as the Super Eagles advanced to the semi-finals via a nail-biting penalty shootout. After 120 minutes of intense football that ended 1-1, Nigeria converted five of their six penalties to Egypt's four, sparking wild celebrations across Lagos, Abuja, and beyond.</p><p>The match will be remembered for two extraordinary individual performances: Egypt's goalkeeper, who made four saves in the shootout only to see his team still eliminated, and Nigeria's captain who scored the decisive penalty with ice-cold composure.</p>`,
        excerpt: 'Nigeria survives an epic 120 minutes to beat Egypt 5-4 on penalties and advance to the Africa Cup of Nations semi-finals.',
        featured_image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600&h=400&fit=crop',
        category_slug: 'sports', is_featured: true, is_breaking: true, is_trending: true, is_pinned: false, view_count: 22300, author_id: 'admin',
      },
      {
        title: 'Kenya\'s Eliud Kipchoge Shatters Marathon World Record Again',
        slug: 'kipchoge-shatters-marathon-world-record-2026',
        subtitle: 'Legend runs 1:57:13 in Berlin — the first sub-two-hour marathon in competition',
        content: `<p>In a performance for the ages, Kenya's Eliud Kipchoge has done the unthinkable again — this time officially. Running in Berlin's mild October conditions, Kipchoge crossed the finish line in 1:57:13, becoming the first human in history to run a marathon in under two hours in a sanctioned competition.</p><p>The record shatters his own previous world mark by over four minutes and is expected to stand for decades. Kipchoge, now 41 years old, defied conventional wisdom about athletic peak ages and showed that human potential has not yet been fully mapped.</p>`,
        excerpt: "Eliud Kipchoge makes history in Berlin, running the first official sub-2-hour marathon in a breathtaking 1:57:13.",
        featured_image: 'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=600&h=400&fit=crop',
        category_slug: 'sports', is_featured: true, is_breaking: true, is_trending: true, is_pinned: true, view_count: 45600, author_id: 'admin',
      },
      {
        title: 'FIFA World Cup 2030: Africa to Host Finals in Joint Bid',
        slug: 'fifa-world-cup-2030-africa-morocco-egypt',
        subtitle: 'Morocco, Egypt, and South Africa awarded hosting rights for centenary World Cup',
        content: `<p>In a landmark moment for African football, FIFA has awarded the 2030 World Cup — the tournament's 100th anniversary edition — to a joint African bid led by Morocco, Egypt, and South Africa. The decision ends decades of anticipation and positions Africa as host of the sport's biggest event for the first time.</p><p>The centenary tournament will feature an expanded 48-team format and will see matches played across 12 stadiums in three countries. The event is projected to generate $40 billion in economic impact for the continent and provide a global platform for African culture, tourism, and business.</p>`,
        excerpt: "FIFA awards the 2030 World Cup centenary to Africa — Morocco, Egypt, and South Africa will host 48 teams across 12 stadiums.",
        featured_image: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=600&h=400&fit=crop',
        category_slug: 'sports', is_featured: false, is_breaking: false, is_trending: true, is_pinned: false, view_count: 18700, author_id: 'reporter2',
      },

      /* ── ENTERTAINMENT ── */
      {
        title: 'Beyoncé Breaks Record with Largest Concert Tour in History',
        slug: 'beyonce-record-largest-concert-tour-history',
        subtitle: "Renaissance World Tour II becomes the highest-grossing tour of all time",
        content: `<p>Beyoncé has shattered yet another record, with her Renaissance World Tour II officially becoming the highest-grossing concert tour in history, surpassing $2.8 billion in revenue across 110 shows on six continents. The tour has sold over 8 million tickets and performed to more than 10 million fans worldwide.</p><p>The production is a marvel of modern entertainment — featuring a 200-person team, a custom-designed stage that transforms mid-show, and an LED floor spanning the size of an Olympic swimming pool. Music industry analysts describe it as the most technically ambitious live show ever staged.</p>`,
        excerpt: "Beyoncé's Renaissance World Tour II surpasses $2.8 billion to become the highest-grossing concert tour in history.",
        featured_image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=600&h=400&fit=crop',
        category_slug: 'entertainment', is_featured: false, is_breaking: false, is_trending: true, is_pinned: false, view_count: 12400, author_id: 'admin',
      },
      {
        title: 'Netflix African Originals Win 12 Emmys in Historic Night for Continent',
        slug: 'netflix-african-originals-emmys-12-wins',
        subtitle: "A record night as African storytelling takes center stage at global awards",
        content: `<p>In a historic night for African cinema and television, Netflix African Original productions swept the Emmy Awards, taking home 12 trophies including Outstanding Drama Series for the Nigerian production "Lagos Dreams" and Outstanding Limited Series for the Kenyan thriller "Nairobi Noir." It is the most awards won by African productions in a single Emmy night.</p><p>The wins signal a profound shift in global entertainment — from Hollywood and European dominance toward a truly multipolar storytelling world. Netflix CEO noted that African Original content now accounts for 22% of the platform's global new subscriber growth, despite representing only 8% of production spend.</p>`,
        excerpt: "Netflix African Originals win 12 Emmys — 'Lagos Dreams' and 'Nairobi Noir' lead a historic night for African storytelling.",
        featured_image: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=600&h=400&fit=crop',
        category_slug: 'entertainment', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 9800, author_id: 'reporter3',
      },

      /* ── HEALTH ── */
      {
        title: 'Scientists Discover Breakthrough Cancer Treatment with 94% Success Rate',
        slug: 'cancer-treatment-breakthrough-94-percent',
        subtitle: 'New CAR-T cell therapy shows unprecedented results in clinical trials',
        content: `<p>In what doctors are calling the most significant advance in oncology in decades, researchers at Johns Hopkins University and the Kenyan Medical Research Institute have announced a new cancer treatment that demonstrated a 94% complete response rate in clinical trials for certain blood cancers.</p><p>The treatment, a next-generation CAR-T cell therapy, works by extracting a patient's own immune cells, engineering them in a laboratory to specifically target cancer cells, and infusing them back into the patient. The improved version targets a wider range of cancer cell markers, dramatically expanding the range of patients who can benefit.</p>`,
        excerpt: 'Next-generation CAR-T cell therapy achieves 94% complete remission in blood cancer patients, fast-tracked for regulatory approval.',
        featured_image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&h=400&fit=crop',
        category_slug: 'health', is_featured: true, is_breaking: false, is_trending: true, is_pinned: true, view_count: 18900, author_id: 'editor',
      },
      {
        title: 'WHO Declares End of Global Mpox Health Emergency',
        slug: 'who-declares-end-mpox-health-emergency',
        subtitle: 'Cases fall 92% globally following successful vaccination campaigns',
        content: `<p>The World Health Organization has officially declared the end of the global mpox public health emergency, citing a dramatic 92% reduction in cases worldwide following extensive vaccination campaigns and improved clinical management protocols. The declaration marks the end of an 18-month public health emergency that had strained health systems across Africa and Europe.</p><p>WHO Director-General praised the unprecedented global cooperation that made the rapid vaccine rollout possible, noting that the response demonstrated what is achievable when nations prioritize health security over political considerations.</p>`,
        excerpt: 'WHO officially ends the global mpox health emergency after cases fall 92%, marking a major public health victory.',
        featured_image: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=600&h=400&fit=crop',
        category_slug: 'health', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 5400, author_id: 'admin',
      },

      /* ── SCIENCE ── */
      {
        title: 'Mars Colonization: SpaceX Sets Launch Date for First Human Mission',
        slug: 'spacex-mars-first-human-mission-launch-date',
        subtitle: 'Elon Musk confirms 2028 launch window for 6-person Mars crew',
        content: `<p>SpaceX has officially announced a 2028 launch window for its first crewed mission to Mars, marking the most concrete step yet toward humanity's interplanetary future. The crew consists of four American astronauts and two international crew members, including Kenya's Dr. Amina Odhiambo, who will become the first African to travel to Mars.</p><p>The Starship vehicle that will carry the crew has completed 14 consecutive successful test flights. SpaceX engineers have solved the re-entry heat shield challenge that plagued earlier prototypes, and the life support system has been validated for the 7-month journey to Mars.</p>`,
        excerpt: "SpaceX announces 2028 Mars mission with a 6-person crew, including Africa's first astronaut to travel to the red planet.",
        featured_image: 'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?w=600&h=400&fit=crop',
        category_slug: 'science', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 9800, author_id: 'editor',
      },
      {
        title: 'Scientists Detect First Confirmed Signs of Life Beyond Earth',
        slug: 'scientists-detect-life-signs-beyond-earth-2026',
        subtitle: 'James Webb Telescope finds biosignature gases in atmosphere of exoplanet K2-18b',
        content: `<p>In what may be the most profound scientific discovery in human history, astronomers using the James Webb Space Telescope have detected definitive biosignature gases — chemical compounds that can only be produced by living organisms — in the atmosphere of K2-18b, an exoplanet 124 light-years from Earth.</p><p>The gases detected include dimethyl sulfide and methane in ratios that Earth's own models indicate cannot be explained by geological or chemical processes alone. While scientists are careful to stress that this is not yet confirmation of extraterrestrial life, the probability of a non-biological explanation is now estimated at less than 0.001%.</p>`,
        excerpt: 'James Webb Telescope detects biosignature gases on exoplanet K2-18b — the strongest evidence yet that life exists beyond Earth.',
        featured_image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600&h=400&fit=crop',
        category_slug: 'science', is_featured: true, is_breaking: true, is_trending: true, is_pinned: true, view_count: 67800, author_id: 'editor',
      },

      /* ── EDUCATION ── */
      {
        title: 'UNESCO Report: Africa Achieves 95% Primary School Enrollment Rate',
        slug: 'unesco-africa-primary-school-enrollment-95-percent',
        subtitle: 'Continent reaches education milestone, but quality and secondary access remain challenges',
        content: `<p>A landmark UNESCO report has revealed that Africa has achieved a 95% primary school enrollment rate — a milestone that would have seemed impossible a generation ago and represents the culmination of two decades of investment in education infrastructure, teacher training, and free school meal programs.</p><p>Countries leading the achievement include Rwanda (99.3%), Kenya (97.8%), Ghana (96.5%), and Ethiopia (95.1%). The progress is attributed to bold policy choices including elimination of school fees, expansion of school feeding programs, and mobile classrooms for nomadic communities.</p>`,
        excerpt: 'UNESCO confirms Africa hits 95% primary school enrollment, but warns that quality and secondary access remain urgent challenges.',
        featured_image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=400&fit=crop',
        category_slug: 'education', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 7300, author_id: 'reporter3',
      },
      {
        title: 'University of Nairobi Ranked Top 10 in Africa, Enters Global Top 200',
        slug: 'university-nairobi-global-top-200-ranking',
        subtitle: 'QS World University Rankings 2026 mark historic milestone for East African higher education',
        content: `<p>The University of Nairobi has made history by breaking into the global top 200 universities for the first time in the institution's 60-year history, according to the QS World University Rankings 2026. The ranking — 187th globally and 8th in Africa — reflects sustained investment in research, international faculty recruitment, and industry partnerships.</p><p>The university's School of Engineering and the Nairobi Institute of Biotechnology, both established with public-private partnership funding, have been particularly influential, producing research that has attracted citations from leading institutions worldwide.</p>`,
        excerpt: 'University of Nairobi breaks into the global top 200 universities — a historic first for East African higher education.',
        featured_image: 'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1607237138185-eedd9c632b0b?w=600&h=400&fit=crop',
        category_slug: 'education', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 3800, author_id: 'reporter2',
      },

      /* ── ENVIRONMENT ── */
      {
        title: 'Great Green Wall Project Crosses 20 Million Hectares Milestone',
        slug: 'great-green-wall-20-million-hectares-africa',
        subtitle: 'Africa\'s monumental reforestation initiative is ahead of schedule for 2030 target',
        content: `<p>Africa's Great Green Wall initiative — an ambitious project to grow an 8,000km belt of forests and vegetation across the Sahel — has crossed the 20 million hectare restoration milestone, putting the project significantly ahead of its 2030 targets. The wall, conceived to combat desertification, is now officially the largest living structure on Earth.</p><p>The project has restored degraded lands across 11 countries, created 350,000 rural jobs, and sequestered an estimated 250 million tonnes of carbon. Communities living along the wall's path report increased rainfall, improved soil fertility, and rising agricultural yields for the first time in decades.</p>`,
        excerpt: "Africa's Great Green Wall crosses 20 million hectares — the largest living structure on Earth is ahead of its 2030 targets.",
        featured_image: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=600&h=400&fit=crop',
        category_slug: 'environment', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 11400, author_id: 'reporter3',
      },
      {
        title: 'Ocean Plastic Reaches Critical Tipping Point, Scientists Warn',
        slug: 'ocean-plastic-critical-tipping-point-warning',
        subtitle: 'New research shows microplastics now present in every ocean sample tested worldwide',
        content: `<p>A comprehensive new study published in Nature has found that microplastic contamination has reached a critical tipping point, with researchers unable to find a single ocean water sample — from the Arctic to Antarctic — that does not contain plastic particles. The research, which analyzed 12,000 samples from 47 countries, paints the most complete picture yet of plastic's penetration into the global marine ecosystem.</p><p>The study warns that without immediate and dramatic reductions in plastic production, microplastic concentrations will reach levels toxic to marine ecosystems within eight years, potentially triggering cascading collapse of ocean food chains.</p>`,
        excerpt: 'Scientists warn of a critical ocean plastic tipping point as microplastics are found in every ocean sample tested globally.',
        featured_image: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=600&h=400&fit=crop',
        category_slug: 'environment', is_featured: false, is_breaking: true, is_trending: true, is_pinned: false, view_count: 8700, author_id: 'admin',
      },

      /* ── CULTURE ── */
      {
        title: 'Afrobeats Takes Over Europe: Genre Now Dominates Streaming Charts in 15 Countries',
        slug: 'afrobeats-dominates-europe-streaming-charts',
        subtitle: 'Burna Boy, Wizkid, and Davido lead a genre revolution that has transformed global music',
        content: `<p>Afrobeats has completed its conquest of European music charts, with the genre now ranking as the most-streamed music style in 15 European countries according to Spotify's annual genre report. Artists like Burna Boy, Wizkid, and Davido have become fixtures in the top 50 charts of countries from Portugal to Sweden, territories that historically had little exposure to African music.</p><p>The phenomenon is more than a music trend — it is a cultural shift. Afrobeats fashion, dance, slang, and aesthetics are now deeply embedded in European youth culture. Several European labels have opened Afrobeats-focused rosters, and three major music festivals have announced dedicated Afrobeats stages for 2026.</p>`,
        excerpt: 'Afrobeats is now the most-streamed genre in 15 European countries — a seismic cultural shift led by Burna Boy, Wizkid, and Davido.',
        featured_image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=400&fit=crop',
        category_slug: 'culture', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 14600, author_id: 'reporter3',
      },
      {
        title: 'Ethiopian Ancient Rock Churches of Lalibela Get UNESCO Expanded Protection',
        slug: 'lalibela-rock-churches-unesco-expanded-protection',
        subtitle: "World's greatest monolithic structures receive enhanced heritage safeguards",
        content: `<p>The ancient rock-hewn churches of Lalibela, Ethiopia — considered one of the wonders of the medieval world — have received significantly expanded UNESCO World Heritage protection following a decade-long advocacy campaign by Ethiopian historians, religious leaders, and preservation experts.</p><p>The new protection zone is five times larger than the original, encompassing surrounding villages, agricultural lands, and underground water systems that are integral to the preservation of the 12 monolithic churches carved from solid rock between the 7th and 13th centuries. An international restoration fund of $75 million has also been established.</p>`,
        excerpt: "Lalibela's rock-hewn churches receive expanded UNESCO protection and a $75 million restoration fund to preserve a global treasure.",
        featured_image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=600&h=400&fit=crop',
        category_slug: 'culture', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 5100, author_id: 'reporter3',
      },

      /* ── TRAVEL ── */
      {
        title: 'Serengeti Named World\'s Best Safari Destination for Record 8th Consecutive Year',
        slug: 'serengeti-worlds-best-safari-destination-2026',
        subtitle: 'Tanzania\'s iconic national park remains the gold standard for wildlife tourism',
        content: `<p>Tanzania's Serengeti National Park has been named the World's Best Safari Destination for a record eighth consecutive year at the World Travel Awards, the global travel industry's most prestigious recognition. The park received nearly 40% more votes than its nearest competitor, Kenya's Masai Mara — making this year's win the most decisive in the award's history.</p><p>The Serengeti hosted 1.2 million visitors last year, contributing $890 million to Tanzania's economy. Conservation advocates note that 78% of the park's revenue is now reinvested into wildlife protection programs, resulting in record lion, cheetah, and elephant populations.</p>`,
        excerpt: "Serengeti wins World's Best Safari for a record 8th year, hosting 1.2M visitors and contributing $890M to Tanzania's economy.",
        featured_image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=600&h=400&fit=crop',
        category_slug: 'travel', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 9200, author_id: 'reporter3',
      },
      {
        title: 'Zanzibar Opens Ultra-Luxury Eco-Resort Powered Entirely by Ocean Waves',
        slug: 'zanzibar-eco-resort-ocean-wave-powered',
        subtitle: 'The Ras Nungwi Coral Lodge generates 100% of its electricity from wave energy converters',
        content: `<p>Zanzibar has set a new global benchmark for sustainable luxury hospitality with the opening of the Ras Nungwi Coral Lodge — the world's first resort powered entirely by wave energy conversion technology. The 48-villa property sits on the northern tip of the island and generates all of its electricity from underwater wave energy converters installed 200 metres offshore.</p><p>The resort has no carbon footprint, processes all waste on-site through a closed-loop system, and employs 94% local staff who received internationally accredited hospitality training funded by the development. It has already been listed among Condé Nast Traveller's top 10 new hotels in the world.</p>`,
        excerpt: "Zanzibar's Ras Nungwi Coral Lodge opens as the world's first wave-powered luxury resort — zero carbon, 94% local employment.",
        featured_image: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=1200&h=680&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=600&h=400&fit=crop',
        category_slug: 'travel', is_featured: false, is_breaking: false, is_trending: true, is_pinned: false, view_count: 6700, author_id: 'reporter3',
      },
    ];

    const authorMap = { admin: adminId, editor: editorId, reporter2: reporter2Id, reporter3: reporter3Id };

    let insertedCount = 0;
    for (const art of articles) {
      const catId = catIds[art.category_slug];
      const authorId = authorMap[art.author_id];
      if (!catId || !authorId) { console.warn(`Skipping: ${art.slug}`); continue; }
      const existing = await pool.query('SELECT id FROM articles WHERE slug=$1', [art.slug]);
      if (existing.rows.length === 0) {
        await pool.query(
          `INSERT INTO articles (title, slug, subtitle, content, excerpt, featured_image, thumbnail, author_id, category_id, status, is_featured, is_breaking, is_trending, is_pinned, view_count, published_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'published',$10,$11,$12,$13,$14,NOW())`,
          [art.title, art.slug, art.subtitle, art.content, art.excerpt, art.featured_image, art.thumbnail, authorId, catId, art.is_featured, art.is_breaking, art.is_trending, art.is_pinned, art.view_count]
        );
        insertedCount++;
      }
    }

    console.log(`✅ ${insertedCount} articles seeded (${articles.length - insertedCount} already existed)`);
    console.log('🎉 Database seeding complete!');
    console.log('\n📝 Login credentials:');
    console.log('  Admin:  admin@isooko.com  / Admin@123');
    console.log('  Author: sarah@isooko.com  / Admin@123');
    console.log('  Author: james@isooko.com  / Admin@123');
    console.log('  Author: amina@isooko.com  / Admin@123');
  } catch (err) {
    console.error('❌ Seeding error:', err.message);
    throw err;
  } finally {
    await pool.end();
  }
};

seed().catch(console.error);
