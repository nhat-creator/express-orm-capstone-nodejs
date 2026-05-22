export type Pin = {
  id: string;
  title: string;
  author: string;
  tag: string;
  h: number;
  w: number;
  seed?: number;
  color: string;
  desc: string;
  previewSrc?: string;
};

export type Category = { id: string; label: string };

export const SAMPLE_PINS: Pin[] = [
  { id: 'p1',  title: 'Minimal Studio Apartment',          author: 'Mai Linh',         tag: 'Nội thất',     h: 1200, w: 800,  seed: 1011, color: '#c9a07a', desc: 'Một căn hộ nhỏ tối giản với tone trung tính và ánh sáng tự nhiên xuyên qua rèm voan. Cảm hứng cho không gian sống chậm.' },
  { id: 'p2',  title: 'Bowl of Ramen, Tokyo',              author: 'Hiro K.',          tag: 'Ẩm thực',      h: 900,  w: 800,  seed: 1080, color: '#d97b3a', desc: 'Tonkotsu đậm vị, trứng lòng đào và nori giòn. Ảnh chụp lúc 11h tối ở Shinjuku.' },
  { id: 'p3',  title: 'Lavender Field, Provence',          author: 'Camille R.',       tag: 'Du lịch',      h: 1500, w: 800,  seed: 1043, color: '#a59cd1', desc: 'Cánh đồng oải hương vào cuối tháng 6. Mùi thơm bao trùm cả thung lũng.' },
  { id: 'p4',  title: 'Brutalist Architecture',            author: 'Anh Tuấn',         tag: 'Kiến trúc',    h: 1100, w: 800,  seed: 1062, color: '#7a7a7a', desc: 'Bê tông trần - thử nghiệm về khối, bóng đổ và sự thô ráp có chủ ý.' },
  { id: 'p5',  title: 'Pastel Skies',                      author: 'Luna B.',          tag: 'Nhiếp ảnh',    h: 1000, w: 800,  seed: 1018, color: '#f6c2c2', desc: 'Hoàng hôn ở Đà Lạt, không filter. Trời tự nó đã đủ đẹp.' },
  { id: 'p6',  title: 'Latte Art Practice',                author: 'Mira',             tag: 'Ẩm thực',      h: 1300, w: 800,  seed: 1025, color: '#b8967a', desc: 'Tulip 6 lá - mất 3 tháng tập mới đẹp được như vầy.' },
  { id: 'p7',  title: 'Mountain Retreat',                  author: 'Đặng Quang',       tag: 'Du lịch',      h: 1400, w: 800,  seed: 1036, color: '#5e7a6a', desc: 'Cabin trong rừng thông, phía bắc Sapa. Cuối tuần lý tưởng.' },
  { id: 'p8',  title: 'Pottery Wheel',                     author: 'Yến Nhi',          tag: 'Thủ công',     h: 950,  w: 800,  seed: 1047, color: '#a47654', desc: 'Lần đầu thử làm gốm. Kết quả không hoàn hảo nhưng rất vui.' },
  { id: 'p9',  title: 'Linen Outfit, Summer',              author: 'Sophie L.',        tag: 'Thời trang',   h: 1200, w: 800,  seed: 1059, color: '#d6c6a8', desc: 'Linen vintage, tone be và trắng kem. Thoải mái cho ngày nắng.' },
  { id: 'p10', title: 'Notion Aesthetic Setup',            author: 'Khang',            tag: 'Workspace',    h: 1000, w: 800,  seed: 1074, color: '#9aa8b5', desc: 'Dashboard cá nhân - habit tracker + reading list + journal. Minh bạch và sạch sẽ.' },
  { id: 'p11', title: 'Mid-Century Reading Nook',          author: 'Vy Trần',          tag: 'Nội thất',     h: 1100, w: 800,  seed: 1084, color: '#b89066', desc: 'Ghế Eames thật xinh khi đặt cạnh cửa sổ buổi sáng.' },
  { id: 'p12', title: 'Berry Tart',                        author: 'Olivia',           tag: 'Ẩm thực',      h: 900,  w: 800,  seed: 1077, color: '#c44d6f', desc: 'Bột bánh giòn, kem custard vanilla, dâu rừng. Đơn giản và đẹp.' },
  { id: 'p13', title: 'Foggy Morning at the Lake',         author: 'Nam Sơn',          tag: 'Nhiếp ảnh',    h: 1400, w: 800,  seed: 1015, color: '#a5b5b8', desc: 'Hồ Tuyền Lâm lúc 5 giờ sáng. Sương dày đặc, không một bóng người.' },
  { id: 'p14', title: 'Watercolor Lemons',                 author: 'Joyce',            tag: 'Nghệ thuật',   h: 1100, w: 800,  seed: 1041, color: '#e3c861', desc: 'Bài tập màu nước hôm nay - bóng đổ vàng chanh trên nền trắng.' },
  { id: 'p15', title: 'Capsule Wardrobe',                  author: 'Hà My',            tag: 'Thời trang',   h: 1200, w: 800,  seed: 1027, color: '#736355', desc: '12 món đồ, 30 outfit. Tone đất, không hoa văn.' },
  { id: 'p16', title: 'Houseplant Corner',                 author: 'Linh Đan',         tag: 'Nội thất',     h: 1300, w: 800,  seed: 1057, color: '#7a9a6b', desc: 'Monstera, pothos, ZZ - bộ ba dễ chăm cho người mới bắt đầu.' },
  { id: 'p17', title: 'Sushi Plate',                       author: 'Kenji',            tag: 'Ẩm thực',      h: 950,  w: 800,  seed: 1065, color: '#5a5a72', desc: 'Omakase 12 món - đặt trước 2 tuần mới có chỗ.' },
  { id: 'p18', title: 'Vintage Camera Collection',         author: 'Đức Anh',          tag: 'Workspace',    h: 1000, w: 800,  seed: 1069, color: '#6b5a4a', desc: 'Leica M3, Pentax 67, Yashica T4. Mỗi cái một câu chuyện.' },
  { id: 'p19', title: 'Sunset over Hội An',                author: 'Phương Nhi',       tag: 'Du lịch',      h: 1100, w: 800,  seed: 1051, color: '#e08a5a', desc: 'Đèn lồng vàng phản chiếu xuống sông Thu Bồn. Khoảnh khắc magic.' },
  { id: 'p20', title: 'Calligraphy Practice',              author: 'An Bình',          tag: 'Nghệ thuật',   h: 950,  w: 800,  seed: 1037, color: '#2a2a2a', desc: 'Mực Tàu và giấy gió. Tập trung và chậm rãi.' },
  { id: 'p21', title: 'Cozy Bedroom Setup',                author: 'Mai Anh',          tag: 'Nội thất',     h: 1250, w: 800,  seed: 1075, color: '#c4a59a', desc: 'Đèn vàng ấm, chăn lụa và đầu giường gỗ tự nhiên.' },
  { id: 'p22', title: 'Bánh mì Trứng',                     author: 'Quỳnh',            tag: 'Ẩm thực',      h: 900,  w: 800,  seed: 1004, color: '#d4a26a', desc: 'Bánh mì giòn, trứng ốp la, pate gan và rau thơm. Sài Gòn morning.' },
  { id: 'p23', title: 'Black & White Portrait',            author: 'Trí Dũng',         tag: 'Nhiếp ảnh',    h: 1300, w: 800,  seed: 1078, color: '#3a3a3a', desc: 'Ilford HP5 đẩy lên ISO 1600. Hạt mịn, độ tương phản cao.' },
  { id: 'p24', title: 'Ceramic Mug Collection',            author: 'Hà Linh',          tag: 'Thủ công',     h: 1000, w: 800,  seed: 1009, color: '#a07a5a', desc: 'Bộ sưu tập mug từ các xưởng gốm Bát Tràng và Hội An.' }
];

export const CATEGORIES: Category[] = [
  { id: 'all',         label: 'Tất cả' },
  { id: 'Nội thất',    label: 'Nội thất' },
  { id: 'Ẩm thực',     label: 'Ẩm thực' },
  { id: 'Du lịch',     label: 'Du lịch' },
  { id: 'Nhiếp ảnh',   label: 'Nhiếp ảnh' },
  { id: 'Thời trang',  label: 'Thời trang' },
  { id: 'Kiến trúc',   label: 'Kiến trúc' },
  { id: 'Nghệ thuật',  label: 'Nghệ thuật' },
  { id: 'Workspace',   label: 'Workspace' },
  { id: 'Thủ công',    label: 'Thủ công' }
];

export function avatarFor(name: string) {
  const palette: [string, string][] = [
    ['#ff8fb9','#b815a0'], ['#ffc48a','#de6262'], ['#8ba9ff','#6f1bb8'],
    ['#a5d6ad','#3d8a52'], ['#ffd76f','#d97b3a'], ['#c4a4f2','#6f1bb8'],
    ['#fea3a3','#b8155e'], ['#9cc3ff','#3a5dba']
  ];
  const i = Math.abs(name.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % palette.length;
  const [a, b] = palette[i];
  const initials = name.split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
  return { gradient: `linear-gradient(135deg, ${a}, ${b})`, initials };
}

export function picsum(seed: number | undefined, w = 600, h = 800) {
  return `https://picsum.photos/seed/m2g${seed}/${w}/${h}`;
}
