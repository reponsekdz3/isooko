// Sample articles seeder
const mysql = require('mysql2/promise');
const slugify = require('slugify');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function seedArticles() {
  let pool;
  try {
    pool = await mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'isooko_news',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });

    console.log('🌱 Seeding sample articles...');

    const sampleArticles = [
      {
        title: 'Global Summit Addresses Climate Change Crisis',
        subtitle: 'World leaders gather to discuss urgent environmental measures',
        content: `<p>World leaders convened at the annual Global Climate Summit to address the escalating climate crisis. The three-day conference brought together representatives from over 190 countries to negotiate new emissions targets and climate financing mechanisms.</p>
<p>The summit opened with impassioned speeches from several heads of state, emphasizing the urgency of collective action. "We are running out of time, but we are not out of hope," stated the UN Secretary-General during the opening ceremony.</p>
<p>Key topics on the agenda include renewable energy transition, climate finance for developing nations, biodiversity protection, and adaptation strategies for vulnerable communities. Several countries announced ambitious new commitments to reduce carbon emissions by 2030.</p>
<p>The conference also saw significant announcements from the private sector, with major corporations pledging billions toward green technology investments and sustainable infrastructure development.</p>
<p>Environmental groups expressed cautious optimism about the proceedings but called for stronger enforcement mechanisms to ensure countries meet their commitments.</p>`,
        category: 'world',
        author: 'john_reporter',
        tags: ['breaking', 'feature'],
        is_featured: true,
        is_trending: true,
        is_breaking: true,
      },
      {
        title: 'Revolutionary AI Model Passes Medical Licensing Exam',
        subtitle: 'New artificial intelligence system achieves unprecedented performance in healthcare testing',
        content: `<p>A groundbreaking artificial intelligence system has passed the medical licensing examination with scores that surpass many human physicians, marking a significant milestone in the application of AI to healthcare.</p>
<p>The AI model, developed by a leading technology company, demonstrated exceptional performance across all sections of the exam, including clinical reasoning, diagnostic accuracy, and treatment recommendations.</p>
<p>Medical professionals have hailed the achievement while raising important questions about the role of AI in patient care. "This doesn't replace doctors, but it could be an incredibly powerful tool in their arsenal," said Dr. Sarah Chen, a leading medical AI researcher.</p>
<p>The technology is expected to be deployed initially as a diagnostic assistance tool in hospitals, helping physicians identify rare conditions and cross-reference symptoms more efficiently.</p>
<p>Ethical considerations remain at the forefront of the discussion, with calls for robust regulatory frameworks to govern the use of AI in critical healthcare decisions.</p>`,
        category: 'technology',
        author: 'sarah_tech',
        tags: ['exclusive', 'analysis'],
        is_featured: true,
        is_trending: true,
      },
      {
        title: 'Major Economic Reform Package Unveiled',
        subtitle: 'Government announces sweeping changes to tax and regulatory framework',
        content: `<p>The government has unveiled a comprehensive economic reform package aimed at stimulating growth, reducing inequality, and modernizing the country's regulatory framework. The ambitious plan touches on taxation, labor laws, trade policy, and digital economy regulation.</p>
<p>Central to the reforms is a restructured tax system designed to reduce the burden on middle-income earners while closing loopholes that have benefited large corporations. The government estimates the changes will generate additional revenue while promoting fairer wealth distribution.</p>
<p>Labor market reforms include provisions for flexible work arrangements, enhanced worker protections in the gig economy, and new investment in workforce retraining programs to address the challenges of automation and technological change.</p>
<p>Business leaders have responded with mixed reactions. Some welcome the clarity and modernization, while others express concern about increased regulatory requirements.</p>
<p>The reforms are expected to face significant debate in parliament, with opposition parties already organizing their response.</p>`,
        category: 'business',
        author: 'mike_politics',
        tags: ['analysis', 'opinion'],
        is_featured: true,
      },
      {
        title: 'Breakthrough in Quantum Computing Achieved',
        subtitle: 'Scientists achieve quantum supremacy with new 1000-qubit processor',
        content: `<p>Researchers have announced a major breakthrough in quantum computing, successfully demonstrating a 1000-qubit quantum processor capable of solving problems that are practically impossible for classical computers.</p>
<p>The achievement, published in a leading scientific journal, represents a tenfold increase in quantum processing power over the previous record. The team behind the breakthrough says it opens the door to practical applications in drug discovery, materials science, cryptography, and optimization problems.</p>
<p>"This is a watershed moment for quantum computing," said lead researcher Dr. Emma Richardson. "We've moved from theoretical possibility to practical demonstration of quantum advantage."</p>
<p>The implications extend across industries, with pharmaceutical companies already expressing interest in using quantum computing to accelerate drug development. Financial institutions are also exploring quantum algorithms for portfolio optimization and risk analysis.</p>
<p>However, experts caution that widespread commercial applications may still be years away, as significant engineering challenges remain in scaling and stabilizing quantum systems.</p>`,
        category: 'science',
        author: 'emma_science',
        tags: ['exclusive', 'breaking'],
        is_trending: true,
      },
      {
        title: 'New Vaccine Shows 95% Efficacy Against Respiratory Virus',
        subtitle: 'Clinical trials complete with promising results for global health',
        content: `<p>A new vaccine developed through an international collaboration has shown 95% efficacy in preventing severe illness from a newly identified respiratory virus, according to results published from large-scale clinical trials.</p>
<p>The vaccine, which was developed using novel mRNA technology, demonstrated strong protection across all age groups and showed particular effectiveness in vulnerable populations including the elderly and immunocompromised individuals.</p>
<p>Health authorities are already beginning the regulatory approval process, with emergency use authorization expected within weeks. Distribution plans are being coordinated with international health organizations to ensure equitable access worldwide.</p>
<p>"These results represent a major step forward in our ability to respond rapidly to emerging infectious diseases," said the head of the World Health Organization's vaccine program.</p>
<p>Manufacturing capacity is being scaled up globally, with multiple facilities preparing for production under technology-sharing agreements designed to maximize global supply.</p>`,
        category: 'health',
        author: 'emma_science',
        tags: ['breaking', 'feature'],
        is_breaking: true,
        is_featured: true,
      },
      {
        title: 'Championship Final Sets Viewership Record',
        subtitle: 'Historic match draws unprecedented global audience',
        content: `<p>The championship final has set a new global viewership record, with an estimated 1.2 billion viewers worldwide tuning in to watch the historic match. The event has been hailed as one of the greatest in the sport's history.</p>
<p>The thrilling contest went into extra time before a dramatic winner sealed the victory, sparking celebrations across the winning nation and widespread admiration from sports fans worldwide.</p>
<p>Social media erupted with reactions throughout the match, generating over 50 million posts and becoming the most-discussed sporting event in digital history.</p>
<p>The economic impact has also been significant, with host cities reporting record tourism revenue and merchandise sales reaching unprecedented levels in the days following the event.</p>
<p>Analysts say the event's success could reshape the landscape of international sports broadcasting and sponsorship deals for years to come.</p>`,
        category: 'sports',
        author: 'john_reporter',
        tags: ['feature', 'live'],
        is_trending: true,
      },
      {
        title: 'Award-Winning Film Redefines Cinema Experience',
        subtitle: 'New release pushes boundaries of storytelling and technology',
        content: `<p>A new film from an acclaimed director has captivated audiences and critics alike, earning record-breaking box office numbers and universal critical praise. The film has been described as a landmark achievement in cinematic storytelling.</p>
<p>Utilizing cutting-edge visual effects combined with a deeply human story, the film represents a new frontier in filmmaking technology. The director spent five years developing the project, working closely with technologists to create never-before-seen visual sequences.</p>
<p>Early reviews have been overwhelmingly positive, with many critics calling it a masterpiece. "This is cinema at its finest - technical innovation in service of genuine emotion," wrote one prominent film critic.</p>
<p>The film's cultural impact has extended beyond the theater, with its themes and imagery becoming part of broader cultural conversations about technology, identity, and human connection.</p>`,
        category: 'entertainment',
        author: 'sarah_tech',
        tags: ['feature', 'review'],
        is_featured: true,
      },
      {
        title: 'Historic Peace Agreement Signed After Decades of Conflict',
        subtitle: 'Nations agree to landmark accord ending long-standing dispute',
        content: `<p>In a historic ceremony attended by world leaders and diplomats, two nations have signed a comprehensive peace agreement ending a conflict that has lasted for decades. The accord addresses key issues including border demarcation, refugee return, economic cooperation, and security guarantees.</p>
<p>The negotiations, which were mediated by international organizations, concluded after months of intensive diplomatic efforts. Both sides made significant compromises that have been praised by the international community.</p>
<p>"Today marks a new chapter in our shared history," said one of the signatories. "Our people have endured enough suffering. It is time for peace and reconciliation."</p>
<p>The agreement includes provisions for international monitoring, economic development programs for affected regions, and a truth and reconciliation commission to address past grievances.</p>
<p>World leaders have welcomed the development, with several announcing economic aid packages to support the peace process and reconstruction efforts.</p>`,
        category: 'world',
        author: 'john_reporter',
        tags: ['breaking', 'exclusive'],
        is_featured: true,
        is_breaking: true,
      },
      {
        title: 'Cryptocurrency Regulation Framework Announced',
        subtitle: 'New rules aim to protect investors while fostering innovation',
        content: `<p>Financial regulators have announced a comprehensive framework for cryptocurrency regulation, balancing consumer protection with the desire to foster innovation in the digital asset space.</p>
<p>The new rules require cryptocurrency exchanges to register with financial authorities, implement robust know-your-customer procedures, and maintain adequate reserves. The framework also establishes guidelines for stablecoins, token offerings, and decentralized finance platforms.</p>
<p>Industry reactions have been mixed. While some welcome the clarity and legitimacy that regulation brings, others worry that overly burdensome requirements could stifle innovation and push businesses to less regulated jurisdictions.</p>
<p>"This framework provides the guardrails that institutional investors have been waiting for," said a financial analyst. "It signals that digital assets are here to stay, but within a responsible framework."</p>
<p>The regulations are expected to take effect in phases, with the most significant provisions rolling out over the next 18 months.</p>`,
        category: 'business',
        author: 'mike_politics',
        tags: ['analysis', 'opinion'],
      },
      {
        title: 'Mars Mission Reaches Critical Milestone',
        subtitle: 'Spacecraft enters Mars orbit ahead of historic landing attempt',
        content: `<p>A new Mars mission has reached a critical milestone, successfully entering the planet's orbit in preparation for what will be the most ambitious landing attempt in the history of Mars exploration.</p>
<p>The spacecraft, carrying a suite of advanced scientific instruments and a small helicopter drone, will attempt to land in a geologically rich region that scientists believe may contain evidence of ancient microbial life.</p>
<p>"This is the culmination of years of work by thousands of scientists and engineers," said the mission's lead scientist. "Every step of this journey has been meticulously planned, and we're ready for the most challenging part - landing on Mars."</p>
<p>The mission represents a significant international collaboration, with contributions from space agencies around the world. If successful, it would be the first mission to return samples from Mars to Earth.</p>
<p>Live coverage of the landing is scheduled for next month, with an expected global audience of hundreds of millions.</p>`,
        category: 'science',
        author: 'emma_science',
        tags: ['exclusive', 'feature'],
        is_trending: true,
      },
      {
        title: 'Mental Health Awareness Reaches New Heights',
        subtitle: 'Global movement transforms workplace and education policies',
        content: `<p>A sweeping global movement to prioritize mental health has resulted in significant policy changes across governments, corporations, and educational institutions. The shift reflects growing recognition of mental health as a fundamental component of overall wellbeing.</p>
<p>Major corporations have implemented comprehensive mental health programs, including mandatory mental health days, access to counseling services, and reduced stigma policies. Several countries have passed legislation requiring mental health education in schools.</p>
<p>"We've seen a paradigm shift in how society views mental health," said a leading psychologist. "The stigma is fading, and people are recognizing that mental health is just as important as physical health."</p>
<p>New research has shown that workplace mental health programs result in significant improvements in productivity, employee retention, and overall job satisfaction, providing a strong business case for continued investment.</p>
<p>The movement has been particularly impactful among younger generations, who have been instrumental in driving the conversation through social media and grassroots organizing.</p>`,
        category: 'health',
        author: 'sarah_tech',
        tags: ['feature', 'analysis'],
      },
      {
        title: 'Electric Vehicle Sales Surge Past Milestone',
        subtitle: 'EV adoption accelerates faster than industry predictions',
        content: `<p>Electric vehicle sales have surged past a critical milestone, accounting for over 30% of all new car sales globally for the first time. The rapid adoption has exceeded even the most optimistic industry predictions.</p>
<p>Driven by falling battery costs, expanding charging infrastructure, and increasingly stringent emissions regulations, consumers are making the switch to electric vehicles at an unprecedented rate.</p>
<p>Traditional automakers are accelerating their electrification timelines, with several announcing plans to phase out internal combustion engines entirely within the next decade.</p>
<p>"The transition is happening faster than anyone anticipated," said an industry analyst. "We've hit an inflection point where electric vehicles are not just environmentally desirable but economically competitive."</p>
<p>The shift is also reshaping global supply chains, with investment in lithium mining, battery manufacturing, and charging infrastructure reaching record levels.</p>`,
        category: 'technology',
        author: 'john_reporter',
        tags: ['trending', 'analysis'],
        is_trending: true,
      },
    ];

    let inserted = 0;
    for (const article of sampleArticles) {
      try {
        // Get author_id
        const [authors] = await pool.query('SELECT id FROM users WHERE username = ?', [article.author]);
        if (!authors.length) continue;

        // Get category_id
        const [categories] = await pool.query('SELECT id FROM categories WHERE slug = ?', [article.category]);
        if (!categories.length) continue;

        const slug = slugify(article.title, { lower: true, strict: true });
        const now = new Date();
        const daysAgo = Math.floor(Math.random() * 30);
        const publishedAt = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

        const [result] = await pool.query(
          `INSERT INTO articles (title, slug, subtitle, content, excerpt, featured_image, thumbnail, author_id, category_id, status, is_featured, is_trending, is_breaking, is_pinned, published_at, view_count, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            article.title,
            slug,
            article.subtitle,
            article.content,
            article.content.substring(0, 200) + '...',
            `https://picsum.photos/seed/${slug}/1200/600`,
            `https://picsum.photos/seed/${slug}/400/300`,
            authors[0].id,
            categories[0].id,
            article.is_featured || false,
            article.is_trending || false,
            article.is_breaking || false,
            false,
            publishedAt,
            Math.floor(Math.random() * 50000) + 100,
            publishedAt,
            publishedAt,
          ]
        );

        // Add tags
        for (const tagName of (article.tags || [])) {
          try {
            const [tags] = await pool.query('SELECT id FROM tags WHERE slug = ?', [tagName.toLowerCase()]);
            if (tags.length) {
              await pool.query('INSERT INTO article_tags (article_id, tag_id) VALUES (?, ?)', [result.insertId, tags[0].id]);
            }
          } catch (e) {}
        }

        // Add trending scores
        await pool.query('INSERT INTO trending_scores (article_id, score, trend_direction) VALUES (?, ?, ?)',
          [result.insertId, Math.random() * 100, 'up']);

        inserted++;
        console.log(`✅ Article "${article.title.substring(0, 50)}..."`);
      } catch (e) {
        // Duplicate or error
      }
    }

    // Create sample regular users
    const users = [
      { username: 'newsreader1', email: 'reader1@isooko.com', name: 'Alice Johnson', role: 'reader' },
      { username: 'newsreader2', email: 'reader2@isooko.com', name: 'Bob Williams', role: 'reader' },
      { username: 'newsreader3', email: 'reader3@isooko.com', name: 'Carol Smith', role: 'reader' },
    ];

    for (const user of users) {
      const hashed = await bcrypt.hash('password123', 12);
      try {
        await pool.query(
          'INSERT INTO users (username, email, password_hash, full_name, role, is_active) VALUES (?, ?, ?, ?, ?, ?)',
          [user.username, user.email, hashed, user.name, user.role, true]
        );
        console.log(`✅ User "${user.name}" created`);
      } catch (e) {}
    }

    // Create sample comments
    const [allArticles] = await pool.query('SELECT id FROM articles LIMIT 10');
    for (const article of allArticles) {
      for (let i = 0; i < Math.floor(Math.random() * 5) + 1; i++) {
        try {
          const comments = [
            'Great article! Very informative.',
            'I disagree with some points but well written.',
            'This is exactly what I needed to read today.',
            'Excellent journalism. Keep it up!',
            'Interesting perspective on this issue.',
            'I would love to see more coverage on this topic.',
            'Very detailed analysis. Thanks for sharing.',
          ];
          const comment = comments[Math.floor(Math.random() * comments.length)];
          const randomUserId = Math.floor(Math.random() * 5) + 1;
          await pool.query(
            'INSERT INTO comments (article_id, user_id, content, is_approved) VALUES (?, ?, ?, TRUE)',
            [article.id, randomUserId, comment]
          );
        } catch (e) {}
      }
    }

    console.log(`\n🎉 Articles seeded: ${inserted}`);
    console.log('✅ Database seeding complete!');
  } catch (err) {
    console.error('❌ Article seeding error:', err.message);
  } finally {
    if (pool) await pool.end();
    process.exit(0);
  }
}

seedArticles();