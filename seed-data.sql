-- ============================================================
-- 1. Users (10 rows)
-- ============================================================
INSERT INTO `Users` (`email`, `fullName`, `age`, `avatar`) VALUES
('alice.nguyen@gmail.com',    'Nguyễn Thị Alice',   24, 'https://i.pravatar.cc/150?img=1'),
('bob.tran@gmail.com',        'Trần Văn Bob',        28, 'https://i.pravatar.cc/150?img=2'),
('carol.le@gmail.com',        'Lê Thị Carol',        22, 'https://i.pravatar.cc/150?img=3'),
('david.pham@gmail.com',      'Phạm Văn David',      31, 'https://i.pravatar.cc/150?img=4'),
('emma.hoang@gmail.com',      'Hoàng Thị Emma',      26, 'https://i.pravatar.cc/150?img=5'),
('frank.do@gmail.com',        'Đỗ Văn Frank',        29, 'https://i.pravatar.cc/150?img=6'),
('grace.vu@gmail.com',        'Vũ Thị Grace',        23, 'https://i.pravatar.cc/150?img=7'),
('henry.bui@gmail.com',       'Bùi Văn Henry',       35, 'https://i.pravatar.cc/150?img=8'),
('iris.dang@gmail.com',       'Đặng Thị Iris',       27, 'https://i.pravatar.cc/150?img=9'),
('jack.ngo@gmail.com',        'Ngô Văn Jack',        30, 'https://i.pravatar.cc/150?img=10');

-- ============================================================
-- 2. Images (10 rows) - userId tham chiếu Users(id) 1..10
-- ============================================================
INSERT INTO `Images` (`imageName`, `url`, `description`, `userId`) VALUES
('sunset_beach.jpg',     'https://picsum.photos/seed/beach/800/600',       'Hoàng hôn tuyệt đẹp trên bãi biển',          1),
('mountain_trek.jpg',    'https://picsum.photos/seed/mountain/800/600',    'Chuyến leo núi đáng nhớ cuối tuần',           2),
('city_night.jpg',       'https://picsum.photos/seed/city/800/600',        'Thành phố lung linh về đêm',                  3),
('flower_garden.jpg',    'https://picsum.photos/seed/flower/800/600',      'Vườn hoa mùa xuân rực rỡ',                   4),
('coffee_morning.jpg',   'https://picsum.photos/seed/coffee/800/600',      'Buổi sáng nhẹ nhàng bên ly cà phê',          5),
('autumn_forest.jpg',    'https://picsum.photos/seed/autumn/800/600',      'Rừng lá đỏ mùa thu',                         6),
('ocean_wave.jpg',       'https://picsum.photos/seed/ocean/800/600',       'Sóng biển xanh trong mùa hè',                7),
('street_food.jpg',      'https://picsum.photos/seed/food/800/600',        'Ẩm thực đường phố Hà Nội',                   8),
('ancient_temple.jpg',   'https://picsum.photos/seed/temple/800/600',      'Ngôi chùa cổ hàng trăm năm tuổi',            9),
('rainy_day.jpg',        'https://picsum.photos/seed/rain/800/600',        'Ngày mưa lãng mạn giữa lòng thành phố',      10);

-- ============================================================
-- 3. Comments (10 rows) - userId & imageId tham chiếu bảng trên
-- ============================================================
INSERT INTO `Comments` (`userId`, `imageId`) VALUES
(2,  1),
(3,  1),
(4,  2),
(5,  3),
(6,  4),
(7,  5),
(8,  6),
(9,  7),
(10, 8),
(1,  10);

-- ============================================================
-- 4. SavedImages (10 rows) - userId & imageId tham chiếu bảng trên
-- ============================================================
INSERT INTO `SavedImages` (`userId`, `imageId`) VALUES
(1,  3),
(2,  5),
(3,  7),
(4,  9),
(5,  2),
(6,  4),
(7,  6),
(8,  8),
(9,  10),
(10, 1);
