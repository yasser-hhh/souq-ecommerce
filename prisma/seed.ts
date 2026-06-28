import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const CATEGORIES = [
  { slug: 'electronics', nameAr: 'إلكترونيات', nameFr: 'Électronique', icon: 'cpu' },
  { slug: 'fashion', nameAr: 'أزياء', nameFr: 'Mode', icon: 'shirt' },
  { slug: 'home', nameAr: 'المنزل والمعيشة', nameFr: 'Maison et déco', icon: 'sofa' },
  { slug: 'beauty', nameAr: 'العناية والجمال', nameFr: 'Beauté et soins', icon: 'sparkles' },
  { slug: 'sports', nameAr: 'رياضة ولياقة', nameFr: 'Sport et fitness', icon: 'dumbbell' },
  { slug: 'books', nameAr: 'كتب وقرطاسية', nameFr: 'Livres et papeterie', icon: 'book' }
];

const PRODUCTS: Record<string, Array<{
  slug: string; nameAr: string; nameFr: string; descAr: string; descFr: string;
  price: number; compareAt?: number; stock: number; image: string; featured?: boolean;
}>> = {
  electronics: [
    { slug: 'wireless-headphones-x2', nameAr: 'سماعات لاسلكية X2', nameFr: 'Casque sans fil X2', descAr: 'سماعات بإلغاء ضوضاء نشط وبطارية تدوم 30 ساعة، مثالية للسفر والعمل اليومي.', descFr: "Casque à réduction de bruit active avec 30h d'autonomie, idéal pour les voyages et le travail quotidien.", price: 89900, compareAt: 119900, stock: 24, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=80', featured: true },
    { slug: 'smartwatch-pulse', nameAr: 'ساعة ذكية بالس', nameFr: 'Montre connectée Pulse', descAr: 'تتبّع نشاطك ونومك ومعدل ضربات القلب، مع شاشة AMOLED ومقاومة للماء.', descFr: "Suivez votre activité, sommeil et fréquence cardiaque avec un écran AMOLED résistant à l'eau.", price: 64900, stock: 18, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&q=80', featured: true },
    { slug: 'portable-speaker-boom', nameAr: 'مكبر صوت محمول بوم', nameFr: 'Enceinte portable Boom', descAr: 'صوت قوي ومقاوم للماء بتصنيف IPX7، يدوم 12 ساعة من التشغيل المستمر.', descFr: '12h de lecture continue, certifié IPX7, son puissant pour intérieur comme extérieur.', price: 39900, stock: 30, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700&q=80' },
    { slug: 'mech-keyboard-k7', nameAr: 'لوحة مفاتيح ميكانيكية K7', nameFr: 'Clavier mécanique K7', descAr: 'مفاتيح ميكانيكية بإضاءة RGB قابلة للتخصيص، مصممة للألعاب والكتابة الطويلة.', descFr: 'Switches mécaniques et rétroéclairage RGB personnalisable, pensé pour le gaming et la frappe intensive.', price: 54900, stock: 15, image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=700&q=80' }
  ],
  fashion: [
    { slug: 'oxford-shirt-classic', nameAr: 'قميص أكسفورد كلاسيكي', nameFr: 'Chemise Oxford classique', descAr: 'قطن مصري 100%، قصة مستقيمة تناسب كل المناسبات.', descFr: '100% coton égyptien, coupe droite adaptée à toutes les occasions.', price: 34900, stock: 40, image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=700&q=80', featured: true },
    { slug: 'denim-jacket-urban', nameAr: 'جاكيت جينز أوربان', nameFr: 'Veste en jean Urban', descAr: 'جينز متين بقصة عصرية، يناسب الفصول المعتدلة.', descFr: 'Denim robuste à la coupe moderne, parfaite pour les saisons intermédiaires.', price: 59900, compareAt: 79900, stock: 22, image: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=700&q=80' },
    { slug: 'leather-belt-noir', nameAr: 'حزام جلدي نوار', nameFr: 'Ceinture cuir Noir', descAr: 'جلد طبيعي بإبزيم معدني أنيق، يدوم لسنوات.', descFr: 'Cuir véritable, boucle métallique élégante, conçue pour durer.', price: 22900, stock: 35, image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=700&q=80' },
    { slug: 'sneakers-runway', nameAr: 'سنيكرز رنواي', nameFr: 'Sneakers Runway', descAr: 'تصميم خفيف ومريح للاستخدام اليومي مع نعل مرن.', descFr: 'Design léger et confortable pour un usage quotidien, semelle souple.', price: 49900, stock: 28, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&q=80' }
  ],
  home: [
    { slug: 'ceramic-vase-terra', nameAr: 'مزهرية سيراميك تيرا', nameFr: 'Vase céramique Terra', descAr: 'مصنوعة يدوياً بطلاء مطفي، تضيف لمسة دافئة لأي غرفة.', descFr: 'Fabriqué à la main, finition mate, apporte une touche chaleureuse à toute pièce.', price: 29900, stock: 20, image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=700&q=80', featured: true },
    { slug: 'linen-bedding-set', nameAr: 'طقم سرير من الكتان', nameFr: 'Parure de lit en lin', descAr: 'كتان طبيعي ناعم يتحسن مع كل غسلة، يضمن نوماً مريحاً.', descFr: 'Lin naturel doux qui s\'améliore à chaque lavage, pour un sommeil paisible.', price: 74900, stock: 16, image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=700&q=80' },
    { slug: 'oak-side-table', nameAr: 'طاولة جانبية من خشب البلوط', nameFr: 'Table d\'appoint en chêne', descAr: 'خشب بلوط صلب بتشطيب طبيعي، تصميم بسيط يدوم طويلاً.', descFr: 'Chêne massif à la finition naturelle, design épuré et durable.', price: 99900, stock: 9, image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=700&q=80' },
    { slug: 'aroma-diffuser-mist', nameAr: 'موزع عطور ميست', nameFr: 'Diffuseur d\'arômes Mist', descAr: 'يبخّر الزيوت العطرية بهدوء مع إضاءة ليلية قابلة للتعديل.', descFr: 'Diffuse les huiles essentielles en silence, avec veilleuse réglable.', price: 27900, stock: 26, image: 'https://images.unsplash.com/photo-1602928321679-911f6c937c8e?w=700&q=80' }
  ],
  beauty: [
    { slug: 'vitamin-c-serum', nameAr: 'سيروم فيتامين سي', nameFr: 'Sérum vitamine C', descAr: 'تركيبة مركزة تفتّح البشرة وتوحّد لونها مع استخدام يومي.', descFr: 'Formule concentrée qui illumine et unifie le teint au quotidien.', price: 32900, stock: 38, image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=700&q=80', featured: true },
    { slug: 'argan-hair-oil', nameAr: 'زيت أرغان للشعر', nameFr: 'Huile d\'argan pour cheveux', descAr: 'أرغان مغربي أصلي 100%، يغذي ويلمّع بدون دهنية.', descFr: '100% argan marocain pur, nourrit et fait briller sans effet gras.', price: 24900, stock: 42, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&q=80' },
    { slug: 'matte-lipstick-set', nameAr: 'طقم أحمر شفاه مطفي', nameFr: 'Set de rouges à lèvres mats', descAr: '4 ألوان أساسية بتركيبة لا تجفّف الشفاه.', descFr: '4 teintes essentielles, formule longue tenue qui ne dessèche pas.', price: 41900, stock: 25, image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=700&q=80' },
    { slug: 'clay-face-mask', nameAr: 'قناع الطين للوجه', nameFr: 'Masque visage à l\'argile', descAr: 'طين طبيعي ينقّي البشرة ويقلّل من ظهور المسام.', descFr: 'Argile naturelle qui purifie la peau et resserre les pores.', price: 18900, stock: 33, image: 'https://images.unsplash.com/photo-1556228720-da4e98c1a3f0?w=700&q=80' }
  ],
  sports: [
    { slug: 'yoga-mat-pro', nameAr: 'سجادة يوغا برو', nameFr: 'Tapis de yoga Pro', descAr: 'مانعة للانزلاق بسماكة 6 مم، مثالية لليوغا والتمارين الأرضية.', descFr: 'Antidérapant, épaisseur 6mm, idéal pour le yoga et les exercices au sol.', price: 29900, stock: 30, image: 'https://images.unsplash.com/photo-1592432678016-e16a256a2cf6?w=700&q=80', featured: true },
    { slug: 'adjustable-dumbbell-set', nameAr: 'طقم دمبل قابل للتعديل', nameFr: 'Set d\'haltères ajustables', descAr: 'من 2.5 إلى 20 كغ بضبط سريع، يوفّر مساحة مقارنة بأطقم متعددة.', descFr: 'De 2,5 à 20kg avec réglage rapide, gain de place comparé à plusieurs paires.', price: 129900, stock: 12, image: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=700&q=80' },
    { slug: 'running-shoes-aero', nameAr: 'حذاء جري إيرو', nameFr: 'Chaussures de course Aero', descAr: 'تخفيف صدمات متقدم ووزن خفيف للجري على مسافات طويلة.', descFr: 'Amorti avancé et légèreté pour la course longue distance.', price: 69900, compareAt: 89900, stock: 20, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&q=80' },
    { slug: 'resistance-bands-kit', nameAr: 'مجموعة أحزمة مقاومة', nameFr: 'Kit de bandes de résistance', descAr: '5 مستويات مقاومة لتمارين القوة والتأهيل في أي مكان.', descFr: '5 niveaux de résistance pour la musculation et la rééducation, partout.', price: 16900, stock: 45, image: 'https://images.unsplash.com/photo-1517344884509-a0c97ec11bcc?w=700&q=80' }
  ],
  books: [
    { slug: 'the-art-of-focus', nameAr: 'كتاب: فن التركيز', nameFr: 'Livre : L\'art de la concentration', descAr: 'دليل عملي لاستعادة التركيز في عالم مليء بالمشتتات.', descFr: 'Un guide pratique pour retrouver sa concentration dans un monde de distractions.', price: 14900, stock: 50, image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=700&q=80', featured: true },
    { slug: 'leather-notebook-a5', nameAr: 'دفتر جلدي A5', nameFr: 'Carnet en cuir A5', descAr: 'ورق سميك 120 غرام وغلاف جلدي طبيعي، 192 صفحة.', descFr: 'Papier épais 120g et couverture en cuir véritable, 192 pages.', price: 19900, stock: 40, image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=700&q=80' },
    { slug: 'history-of-tomorrow', nameAr: 'كتاب: تاريخ الغد', nameFr: 'Livre : Histoire de demain', descAr: 'رحلة فكرية في مستقبل التكنولوجيا والمجتمع.', descFr: 'Un voyage intellectuel dans le futur de la technologie et de la société.', price: 17900, stock: 28, image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=700&q=80' },
    { slug: 'fountain-pen-classic', nameAr: 'قلم حبر كلاسيكي', nameFr: 'Stylo plume classique', descAr: 'ريشة من الفولاذ المقاوم للصدأ بتدفق حبر سلس.', descFr: 'Plume en acier inoxydable, écoulement d\'encre fluide et régulier.', price: 27900, stock: 22, image: 'https://images.unsplash.com/photo-1583485088034-697b5bc36b30?w=700&q=80' }
  ]
};

async function main() {
  console.log('Seeding...');

  const categoryRecords: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: c
    });
    categoryRecords[c.slug] = cat.id;
  }

  for (const [catSlug, products] of Object.entries(PRODUCTS)) {
    for (const p of products) {
      await prisma.product.upsert({
        where: { slug: p.slug },
        update: {},
        create: {
          slug: p.slug,
          nameAr: p.nameAr,
          nameFr: p.nameFr,
          descriptionAr: p.descAr,
          descriptionFr: p.descFr,
          priceCents: p.price,
          compareAtCents: p.compareAt ?? null,
          stock: p.stock,
          image: p.image,
          featured: p.featured ?? false,
          categoryId: categoryRecords[catSlug]
        }
      });
    }
  }

  const adminPassword = await bcrypt.hash('admin1234', 10);
  await prisma.user.upsert({
    where: { email: 'admin@souq.test' },
    update: {},
    create: { name: 'Admin Souq', email: 'admin@souq.test', passwordHash: adminPassword, role: 'ADMIN' }
  });

  const customerPassword = await bcrypt.hash('client1234', 10);
  await prisma.user.upsert({
    where: { email: 'client@souq.test' },
    update: {},
    create: { name: 'Yasser', email: 'client@souq.test', passwordHash: customerPassword, role: 'CUSTOMER' }
  });

  console.log('Done. Admin: admin@souq.test / admin1234 — Client: client@souq.test / client1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
