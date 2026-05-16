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

    const categories = [
      { name: 'World', slug: 'world', description: 'Global news and international affairs', icon: '🌍', color: '#3b82f6' },
      { name: 'Technology', slug: 'technology', description: 'Tech innovations, gadgets, and digital trends', icon: '💻', color: '#8b5cf6' },
      { name: 'Business', slug: 'business', description: 'Economy, markets, and business insights', icon: '📈', color: '#10b981' },
      { name: 'Sports', slug: 'sports', description: 'Sports news, scores, and highlights', icon: '⚽', color: '#f59e0b' },
      { name: 'Health', slug: 'health', description: 'Health, wellness, and medical breakthroughs', icon: '🏥', color: '#ef4444' },
      { name: 'Entertainment', slug: 'entertainment', description: 'Movies, music, and celebrity news', icon: '🎬', color: '#ec4899' },
      { name: 'Politics', slug: 'politics', description: 'Political news, elections, and governance', icon: '🏛️', color: '#6366f1' },
      { name: 'Science', slug: 'science', description: 'Scientific discoveries and research', icon: '🔬', color: '#14b8a6' },
    ];

    const catIds = {};
    for (const cat of categories) {
      const res = await pool.query(
        `INSERT INTO categories (name, slug, description, icon, color, is_active, sort_order)
         VALUES ($1,$2,$3,$4,$5,true,$6)
         ON CONFLICT (slug) DO UPDATE SET name=$1, description=$3, icon=$4, color=$5 RETURNING id`,
        [cat.name, cat.slug, cat.description, cat.icon, cat.color, categories.indexOf(cat)]
      );
      catIds[cat.slug] = res.rows[0].id;
    }
    console.log('✅ Categories seeded');

    const articles = [
      {
        title: 'Global Leaders Gather for Historic Climate Summit in Nairobi',
        slug: 'global-climate-summit-nairobi-2026',
        subtitle: 'World powers pledge unprecedented funding for renewable energy transition',
        content: `<p>World leaders from over 180 countries have converged on Nairobi for what experts are calling the most consequential climate conference in history. The three-day summit, hosted by Kenya's President, has already produced several landmark agreements.</p><p>The United States, European Union, China, and India — collectively responsible for over 60% of global carbon emissions — have jointly committed to achieving net-zero emissions by 2045, five years ahead of previous targets.</p><p>"This is not just a moment in history, it is a turning point," said UN Secretary-General during the opening ceremony. "The decisions made here in Nairobi will determine the kind of planet our grandchildren inherit."</p><p>The summit has also announced a $500 billion Green Transition Fund, specifically designed to help developing nations shift away from fossil fuels without sacrificing economic growth. African nations will be the primary beneficiaries, with Kenya, Nigeria, and South Africa leading regional implementation.</p>`,
        excerpt: 'World powers pledge unprecedented funding for renewable energy as historic climate agreements are signed in Nairobi.',
        featured_image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=400&h=250&fit=crop',
        category_slug: 'world', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 15420, author_id: reporter2Id,
      },
      {
        title: 'OpenAI Unveils GPT-5: The Most Powerful AI Model Ever Built',
        slug: 'openai-gpt5-most-powerful-ai-model',
        subtitle: 'New model demonstrates human-level reasoning across science, law, and medicine',
        content: `<p>OpenAI has officially unveiled GPT-5, its most capable artificial intelligence model to date, marking what many experts are calling a watershed moment in the history of artificial intelligence. The new model demonstrates performance that rivals human experts across a broad range of complex domains.</p><p>In benchmark tests, GPT-5 achieved scores equivalent to top-percentile human performance in medical licensing exams, bar examinations, and advanced scientific reasoning tasks. Perhaps most remarkably, the model demonstrated genuine multi-step reasoning capabilities that previous systems had struggled with.</p><p>"GPT-5 doesn't just retrieve information — it reasons, plans, and creates solutions to problems it has never encountered before," said OpenAI's CEO in a live demonstration. "This changes the fundamental nature of how humans and AI collaborate."</p>`,
        excerpt: "OpenAI's latest model achieves expert-level performance in medicine, law, and science — reshaping the future of human-AI collaboration.",
        featured_image: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=400&h=250&fit=crop',
        category_slug: 'technology', is_featured: true, is_breaking: true, is_trending: true, is_pinned: true, view_count: 32100, author_id: editorId,
      },
      {
        title: 'Global Stock Markets Surge to Record Highs on Inflation Data',
        slug: 'global-stock-markets-record-highs-inflation',
        subtitle: "S&P 500 breaks 6,000 barrier as Fed signals end of rate hike cycle",
        content: `<p>Global financial markets erupted in celebration on Wednesday as better-than-expected inflation data and a surprise Federal Reserve statement sent stock indices to all-time highs. The S&P 500 crossed the historic 6,000-point barrier for the first time in its history, while European and Asian markets also posted significant gains.</p><p>The catalyst was a U.S. Consumer Price Index report showing inflation falling to 2.1% annually — dangerously close to the Fed's 2% target and well below economists' expectations of 2.8%.</p>`,
        excerpt: "S&P 500 surpasses 6,000 points for the first time as inflation cools and the Federal Reserve signals imminent rate cuts.",
        featured_image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=400&h=250&fit=crop',
        category_slug: 'business', is_featured: true, is_breaking: false, is_trending: true, is_pinned: false, view_count: 8750, author_id: adminId,
      },
      {
        title: 'Africa Cup of Nations: Nigeria Advances to Semi-Finals in Dramatic Penalty Shootout',
        slug: 'afcon-nigeria-semi-finals-penalty-shootout',
        subtitle: 'Super Eagles edge Egypt 5-4 on penalties in a match for the ages',
        content: `<p>The Africa Cup of Nations quarter-final between Nigeria and Egypt descended into complete chaos, drama, and ultimately euphoria for Nigerian fans as the Super Eagles advanced to the semi-finals via a nail-biting penalty shootout. After 120 minutes of intense football that ended 1-1, Nigeria converted five of their six penalties to Egypt's four, sparking wild celebrations across Lagos, Abuja, and beyond.</p>`,
        excerpt: 'Nigeria survives an epic 120 minutes to beat Egypt 5-4 on penalties and advance to the Africa Cup of Nations semi-finals.',
        featured_image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=400&h=250&fit=crop',
        category_slug: 'sports', is_featured: false, is_breaking: true, is_trending: true, is_pinned: false, view_count: 22300, author_id: adminId,
      },
      {
        title: 'Scientists Discover Breakthrough Cancer Treatment with 94% Success Rate',
        slug: 'cancer-treatment-breakthrough-94-percent',
        subtitle: 'New CAR-T cell therapy shows unprecedented results in clinical trials',
        content: `<p>In what doctors are calling the most significant advance in oncology in decades, researchers at Johns Hopkins University and the Kenyan Medical Research Institute have announced a new cancer treatment that demonstrated a 94% complete response rate in clinical trials for certain blood cancers.</p><p>The treatment, a next-generation CAR-T cell therapy, works by extracting a patient's own immune cells, engineering them in a laboratory to specifically target cancer cells, and infusing them back into the patient.</p>`,
        excerpt: 'Next-generation CAR-T cell therapy achieves 94% complete remission in blood cancer patients, fast-tracked for regulatory approval.',
        featured_image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=250&fit=crop',
        category_slug: 'health', is_featured: true, is_breaking: false, is_trending: true, is_pinned: true, view_count: 18900, author_id: editorId,
      },
      {
        title: 'Beyoncé Breaks Record with Largest Concert Tour in History',
        slug: 'beyonce-record-largest-concert-tour-history',
        subtitle: "Renaissance World Tour II becomes the highest-grossing tour of all time",
        content: `<p>Beyoncé has shattered yet another record, with her Renaissance World Tour II officially becoming the highest-grossing concert tour in history, surpassing $2.8 billion in revenue across 110 shows on six continents. The tour has sold over 8 million tickets and performed to more than 10 million fans worldwide.</p>`,
        excerpt: "Beyoncé's Renaissance World Tour II surpasses $2.8 billion to become the highest-grossing concert tour in history.",
        featured_image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=400&h=250&fit=crop',
        category_slug: 'entertainment', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 12400, author_id: adminId,
      },
      {
        title: 'East Africa Elections: Tanzania Sees Record Voter Turnout',
        slug: 'tanzania-elections-record-voter-turnout',
        subtitle: 'Democracy celebrates as 78% of eligible voters cast ballots in historic poll',
        content: `<p>Tanzania has recorded a historic voter turnout of 78% in its general elections, the highest since multiparty elections were introduced in 1995. Election officials, international observers, and democracy advocates are celebrating what they call a powerful affirmation of democratic values across East Africa.</p>`,
        excerpt: "Tanzania records 78% voter turnout in general elections, celebrated as the country's greatest democratic moment.",
        featured_image: 'https://images.unsplash.com/photo-1541872705-1f73c6400ec9?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1541872705-1f73c6400ec9?w=400&h=250&fit=crop',
        category_slug: 'politics', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 6700, author_id: reporter2Id,
      },
      {
        title: 'Mars Colonization: SpaceX Sets Launch Date for First Human Mission',
        slug: 'spacex-mars-first-human-mission-launch-date',
        subtitle: 'Elon Musk confirms 2028 launch window for 6-person Mars crew',
        content: `<p>SpaceX has officially announced a 2028 launch window for its first crewed mission to Mars, marking the most concrete step yet toward humanity's interplanetary future. The crew consists of four American astronauts and two international crew members, including Kenya's Dr. Amina Odhiambo, who will become the first African to travel to Mars.</p>`,
        excerpt: "SpaceX announces 2028 Mars mission with a 6-person crew, including Africa's first astronaut to travel to the red planet.",
        featured_image: 'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?w=400&h=250&fit=crop',
        category_slug: 'science', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 9800, author_id: editorId,
      },
      {
        title: 'Apple Vision Pro 2: The Future of Spatial Computing Has Arrived',
        slug: 'apple-vision-pro-2-spatial-computing-future',
        subtitle: 'Second-generation headset is thinner, cheaper, and far more powerful',
        content: `<p>Apple has unveiled the Vision Pro 2, the successor to its groundbreaking mixed reality headset, addressing nearly every criticism of the original while pushing the boundaries of what is possible in spatial computing. The new device is 40% lighter and starts at $2,499 — a full $1,000 less than its predecessor.</p>`,
        excerpt: "Apple's Vision Pro 2 is 40% lighter, 6 hours of battery life, and $1,000 cheaper — the spatial computing era begins in earnest.",
        featured_image: 'https://images.unsplash.com/photo-1695048133142-1a20484429be?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1695048133142-1a20484429be?w=400&h=250&fit=crop',
        category_slug: 'technology', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 14200, author_id: editorId,
      },
      {
        title: "Kenya's Silicon Savannah Attracts $2 Billion in Foreign Tech Investment",
        slug: 'kenya-silicon-savannah-2-billion-investment',
        subtitle: "Nairobi emerges as Africa's premier tech hub with record foreign direct investment",
        content: `<p>Nairobi's technology ecosystem, long celebrated as Africa's "Silicon Savannah," has attracted a record $2 billion in foreign direct investment in the first half of this year alone. Major investors include Microsoft, which announced a $200 million African AI research center in Nairobi, and Google, which is expanding its existing office by 300%.</p>`,
        excerpt: "Kenya attracts $2 billion in tech investment in six months as Microsoft, Google, and global VCs bet big on Africa's digital future.",
        featured_image: 'https://images.unsplash.com/photo-1611348586804-61bf6c080437?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1611348586804-61bf6c080437?w=400&h=250&fit=crop',
        category_slug: 'business', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 7600, author_id: reporter2Id,
      },
      {
        title: 'WHO Declares End of Global Mpox Health Emergency',
        slug: 'who-declares-end-mpox-health-emergency',
        subtitle: 'Cases fall 92% globally following successful vaccination campaigns',
        content: `<p>The World Health Organization has officially declared the end of the global mpox public health emergency, citing a dramatic 92% reduction in cases worldwide following extensive vaccination campaigns and improved clinical management protocols.</p>`,
        excerpt: 'WHO officially ends the global mpox health emergency after cases fall 92%, marking a major public health victory.',
        featured_image: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400&h=250&fit=crop',
        category_slug: 'health', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 5400, author_id: adminId,
      },
      {
        title: "Rwanda's Kigali Named World's Most Livable City for Third Consecutive Year",
        slug: 'kigali-worlds-most-livable-city-third-year',
        subtitle: 'African city beats Singapore and Vienna in global quality of life ranking',
        content: `<p>Kigali, Rwanda's capital, has been named the world's most livable city for the third consecutive year in the Economist Intelligence Unit's Global Liveability Index, beating perennial favorites like Vienna, Singapore, and Copenhagen.</p>`,
        excerpt: "Kigali tops the global liveability index for a third straight year, beating Singapore and Vienna in every measured category.",
        featured_image: 'https://images.unsplash.com/photo-1562699560-144e5c8f80b4?w=1200&h=600&fit=crop',
        thumbnail: 'https://images.unsplash.com/photo-1562699560-144e5c8f80b4?w=400&h=250&fit=crop',
        category_slug: 'world', is_featured: false, is_breaking: false, is_trending: false, is_pinned: false, view_count: 4200, author_id: reporter2Id,
      },
    ];

    let insertedCount = 0;
    for (const art of articles) {
      const catId = catIds[art.category_slug];
      const existing = await pool.query('SELECT id FROM articles WHERE slug=$1', [art.slug]);
      if (existing.rows.length === 0) {
        await pool.query(
          `INSERT INTO articles (title, slug, subtitle, content, excerpt, featured_image, thumbnail, author_id, category_id, status, is_featured, is_breaking, is_trending, is_pinned, view_count, published_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'published',$10,$11,$12,$13,$14,NOW())`,
          [art.title, art.slug, art.subtitle, art.content, art.excerpt, art.featured_image, art.thumbnail, art.author_id, catId, art.is_featured, art.is_breaking, art.is_trending, art.is_pinned, art.view_count]
        );
        insertedCount++;
      }
    }

    console.log(`✅ ${insertedCount} articles seeded`);
    console.log('🎉 Database seeding complete!');
    console.log('\n📝 Login credentials:');
    console.log('  Admin:  admin@isooko.com  / Admin@123');
    console.log('  Author: sarah@isooko.com  / Admin@123');
    console.log('  Author: james@isooko.com  / Admin@123');
  } catch (err) {
    console.error('❌ Seeding error:', err.message);
    throw err;
  } finally {
    await pool.end();
  }
};

seed().catch(console.error);
