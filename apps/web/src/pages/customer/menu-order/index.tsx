import { useState } from 'react';
import {
  Banknote,
  Check,
  ChevronRight,
  Clock,
  CreditCard,
  LayoutGrid,
  LayoutList,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Smartphone,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthImageFallback as ImageWithFallback } from '@/components/figma/auth-image-fallback';

interface MenuItem {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  prepTime: string;
  isAvailable: boolean;
  isPopular?: boolean;
}

interface CartItem extends MenuItem {
  quantity: number;
  notes?: string;
}

const MOCK_MENU: MenuItem[] = [
  {
    id: '1',
    name: 'Phở Bò Đặc Biệt',
    nameEn: 'Special Beef Pho',
    description: 'Phở bò truyền thống với nước dùng ninh 24h, thịt bò tươi',
    price: 65000,
    image: 'vietnamese beef pho',
    category: 'Món Chính',
    rating: 4.8,
    prepTime: '15-20 phút',
    isAvailable: true,
    isPopular: true,
  },
  {
    id: '2',
    name: 'Bún Chả Hà Nội',
    nameEn: 'Hanoi Grilled Pork with Noodles',
    description: 'Thịt nướng thơm phức, nước mắm chua ngọt đặc trưng',
    price: 55000,
    image: 'bun cha hanoi',
    category: 'Món Chính',
    rating: 4.9,
    prepTime: '10-15 phút',
    isAvailable: true,
    isPopular: true,
  },
  {
    id: '3',
    name: 'Gỏi Cuốn Tôm Thịt',
    nameEn: 'Fresh Spring Rolls',
    description: 'Gỏi cuốn tươi ngon với tôm, thịt, rau sống và nước chấm đậu phộng',
    price: 35000,
    image: 'vietnamese spring rolls',
    category: 'Khai Vị',
    rating: 4.7,
    prepTime: '5-10 phút',
    isAvailable: true,
  },
  {
    id: '4',
    name: 'Cơm Tấm Sườn Nướng',
    nameEn: 'Grilled Pork Chop with Broken Rice',
    description: 'Sườn nướng thơm lừng, cơm tấm dẻo, trứng ốp la',
    price: 50000,
    image: 'com tam suon nuong',
    category: 'Món Chính',
    rating: 4.6,
    prepTime: '15-20 phút',
    isAvailable: true,
  },
  {
    id: '5',
    name: 'Chả Giò Giòn',
    nameEn: 'Crispy Fried Spring Rolls',
    description: 'Chả giò chiên giòn rụm, nhân thịt hải sản thơm ngon',
    price: 40000,
    image: 'vietnamese fried spring rolls',
    category: 'Khai Vị',
    rating: 4.5,
    prepTime: '10-15 phút',
    isAvailable: true,
  },
  {
    id: '6',
    name: 'Trà Đá Chanh',
    nameEn: 'Iced Lemon Tea',
    description: 'Trà đá chanh tươi mát lạnh, giải nhiệt',
    price: 15000,
    image: 'iced lemon tea',
    category: 'Đồ Uống',
    rating: 4.3,
    prepTime: '2-5 phút',
    isAvailable: true,
  },
  {
    id: '7',
    name: 'Cà Phê Sữa Đá',
    nameEn: 'Iced Vietnamese Coffee',
    description: 'Cà phê phin truyền thống, đậm đà với sữa đặc',
    price: 25000,
    image: 'vietnamese iced coffee',
    category: 'Đồ Uống',
    rating: 4.8,
    prepTime: '5-7 phút',
    isAvailable: true,
  },
  {
    id: '8',
    name: 'Bánh Flan Caramen',
    nameEn: 'Caramel Flan',
    description: 'Bánh flan mịn màng, ngọt ngào với lớp caramen thơm',
    price: 20000,
    image: 'caramel flan dessert',
    category: 'Tráng Miệng',
    rating: 4.4,
    prepTime: '2-5 phút',
    isAvailable: true,
  },
];

const CATEGORIES = ['Tất Cả', 'Món Chính', 'Khai Vị', 'Đồ Uống', 'Tráng Miệng'];

export default function MenuOrderPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('Tất Cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<string>('');
  const [orderNotes, setOrderNotes] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastTimeout, setToastTimeout] = useState<NodeJS.Timeout | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  // Mock table info from QR code
  const tableInfo = {
    restaurantName: 'Nhà Hàng Hương Việt',
    tableNumber: 'A-05',
    location: 'Tầng 1, Khu A',
  };

  // Get total items in cart
  const cartTotal = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // Filter menu items
  const filteredMenu = MOCK_MENU.filter(item => {
    const matchCategory = selectedCategory === 'Tất Cả' || item.category === selectedCategory;
    const matchSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nameEn.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  // Add to cart
  const addToCart = (item: MenuItem, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => (i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i));
      }
      return [...prev, { ...item, quantity }];
    });

    // Clear previous timeout if exists
    if (toastTimeout) {
      clearTimeout(toastTimeout);
    }

    // Show toast notification
    setToastMessage(`Đã thêm ${item.name} vào giỏ hàng`);
    setShowToast(true);

    // Auto hide after 3 seconds
    const timeout = setTimeout(() => {
      setShowToast(false);
    }, 3000);
    setToastTimeout(timeout);
  };

  // Update cart quantity
  const updateQuantity = (itemId: string, change: number) => {
    setCart(prev => {
      return prev
        .map(item => {
          if (item.id === itemId) {
            const newQuantity = item.quantity + change;
            return { ...item, quantity: newQuantity };
          }
          return item;
        })
        .filter(item => item.quantity > 0);
    });
  };

  // Remove from cart
  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(item => item.id !== itemId));
  };

  // Format currency
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24" style={{ fontFamily: 'Poppins, sans-serif' }}>
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white shadow-sm">
        {/* Restaurant Info */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <UtensilsCrossed className="w-4 h-4" />
                <h1 className="font-semibold">{tableInfo.restaurantName}</h1>
              </div>
              <div className="flex items-center gap-3 text-xs text-orange-100">
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span>Bàn {tableInfo.tableNumber}</span>
                </div>
                <span>•</span>
                <span>{tableInfo.location}</span>
              </div>
            </div>

            {/* Cart Icon */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowCart(true)}
              className="relative w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center ml-3"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartTotal > 0 && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-white text-orange-600 rounded-full flex items-center justify-center text-xs font-semibold">
                  {cartTotal}
                </div>
              )}
            </motion.button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-4 pb-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm món ăn..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm"
              />
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-full p-0.5 relative">
              {/* Animated Background */}
              <motion.div
                className="absolute w-8 h-8 bg-white shadow-sm rounded-full"
                initial={false}
                animate={{
                  x: viewMode === 'list' ? 2 : 38,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 500,
                  damping: 35,
                }}
                style={{ top: '2px', left: '0px' }}
              />

              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-full transition-colors relative z-10 ${
                  viewMode === 'list' ? 'text-orange-600' : 'text-gray-400'
                }`}
              >
                <LayoutList className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-full transition-colors relative z-10 ${
                  viewMode === 'grid' ? 'text-orange-600' : 'text-gray-400'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="px-4 pb-3 overflow-x-auto scrollbar-hide">
          <div className="flex gap-2">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  selectedCategory === category
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/30'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className={`px-4 py-4 ${viewMode === 'grid' ? 'grid grid-cols-2 gap-3' : 'space-y-3'}`}>
        {filteredMenu.length === 0 ? (
          <div className="text-center py-12 col-span-2">
            <p className="text-gray-400">Không tìm thấy món ăn</p>
          </div>
        ) : viewMode === 'list' ? (
          filteredMenu.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => setSelectedItem(item)}
              className="bg-white rounded-2xl shadow-sm overflow-hidden active:scale-98 transition-transform"
            >
              <div className="flex gap-3 p-3">
                {/* Image */}
                <div className="relative flex-shrink-0">
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-100">
                    <ImageWithFallback
                      src={`https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400`}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {item.isPopular && (
                    <div className="absolute -top-1 -right-1 bg-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full font-medium shadow-lg">
                      Hot
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 mb-0.5 line-clamp-1">{item.name}</h3>
                  <p className="text-[11px] text-gray-400 mb-1.5 line-clamp-1">{item.nameEn}</p>
                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">{item.description}</p>

                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-orange-600 font-semibold mb-1">
                        {formatPrice(item.price)}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-gray-400">
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span>{item.rating}</span>
                        </div>
                        <span>•</span>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{item.prepTime}</span>
                        </div>
                      </div>
                    </div>

                    {/* Add to Cart Button */}
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={e => {
                        e.stopPropagation();
                        addToCart(item);
                      }}
                      className="w-9 h-9 bg-orange-500 text-white rounded-xl flex items-center justify-center shadow-md shadow-orange-500/30 active:shadow-sm transition-shadow"
                    >
                      <Plus className="w-5 h-5" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          // Grid View
          filteredMenu.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => setSelectedItem(item)}
              className="bg-white rounded-2xl shadow-sm overflow-hidden active:scale-98 transition-transform"
            >
              {/* Image */}
              <div className="relative">
                <div className="w-full aspect-square bg-gray-100">
                  <ImageWithFallback
                    src={`https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400`}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                {item.isPopular && (
                  <div className="absolute top-2 right-2 bg-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full font-medium shadow-lg">
                    Hot
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-3">
                <h3 className="font-semibold text-sm text-gray-900 mb-0.5 line-clamp-1">
                  {item.name}
                </h3>
                <p className="text-[10px] text-gray-400 mb-2 line-clamp-1">{item.nameEn}</p>

                <div className="flex items-center gap-1.5 mb-2 text-[10px] text-gray-400">
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span>{item.rating}</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{item.prepTime}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-orange-600 font-semibold text-sm">
                    {formatPrice(item.price)}
                  </div>

                  {/* Add to Cart Button */}
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={e => {
                      e.stopPropagation();
                      addToCart(item);
                    }}
                    className="w-8 h-8 bg-orange-500 text-white rounded-lg flex items-center justify-center shadow-md shadow-orange-500/30 active:shadow-sm transition-shadow"
                  >
                    <Plus className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Item Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="absolute inset-x-0 bottom-0 bg-white rounded-t-3xl max-h-[90vh] flex flex-col"
            >
              {/* Scrollable Content */}
              <div className="flex-1 overflow-auto">
                {/* Image */}
                <div className="relative h-56 bg-gray-100 rounded-t-3xl overflow-hidden">
                  <ImageWithFallback
                    src={`https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800`}
                    alt={selectedItem.name}
                    className="w-full h-full object-cover"
                  />
                  {selectedItem.isPopular && (
                    <div className="absolute top-4 left-4 bg-orange-500 text-white text-xs px-3 py-1.5 rounded-full font-medium shadow-lg">
                      🔥 Món phổ biến
                    </div>
                  )}

                  {/* Close Button */}
                  <button
                    onClick={() => setSelectedItem(null)}
                    className="absolute top-4 right-4 w-9 h-9 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-5">
                  <h2 className="font-semibold text-gray-900 mb-1">{selectedItem.name}</h2>
                  <p className="text-xs text-gray-400 mb-3">{selectedItem.nameEn}</p>

                  <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-1.5 text-sm">
                      <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium text-gray-900">{selectedItem.rating}</span>
                      </div>
                      <span className="text-gray-400 text-xs">(128)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm">
                      <div className="flex items-center gap-1 bg-orange-50 px-2 py-1 rounded-lg">
                        <Clock className="w-3.5 h-3.5 text-orange-600" />
                        <span className="text-gray-900 text-xs">{selectedItem.prepTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h3 className="text-xs font-semibold text-gray-900 mb-2">Mô tả</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {selectedItem.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Fixed Footer */}
              <div className="border-t border-gray-100 bg-white p-4">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="text-xs text-gray-500 mb-0.5">Giá</div>
                    <div className="font-semibold text-orange-600">
                      {formatPrice(selectedItem.price)}
                    </div>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      addToCart(selectedItem);
                      setSelectedItem(null);
                    }}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-3.5 rounded-xl font-medium shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Thêm vào giỏ
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <AnimatePresence>
        {showCart && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCart(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg h-[85vh] flex flex-col"
            >
              {/* Header */}
              <div className="p-6 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-xl font-semibold">Giỏ hàng của bạn</h2>
                  <button
                    onClick={() => setShowCart(false)}
                    className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-gray-500">
                  {cartTotal} món • Bàn {tableInfo.tableNumber}
                </p>
              </div>

              {/* Cart Items */}
              <div className="flex-1 overflow-auto p-6 space-y-3">
                {cart.map(item => (
                  <div key={item.id} className="bg-gray-50 rounded-2xl p-4 flex gap-3">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-white flex-shrink-0">
                      <ImageWithFallback
                        src={`https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200`}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 mb-0.5 line-clamp-1">
                            {item.name}
                          </h3>
                          <p className="text-sm text-orange-600 font-medium">
                            {formatPrice(item.price)}
                          </p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-gray-400 hover:text-red-500 p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2">
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-gray-200 shadow-sm"
                        >
                          <Minus className="w-4 h-4" />
                        </motion.button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-8 h-8 bg-orange-500 text-white rounded-lg flex items-center justify-center shadow-sm shadow-orange-500/30"
                        >
                          <Plus className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="p-6 pt-4 border-t border-gray-100 space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Tạm tính</span>
                    <span className="font-medium">{formatPrice(cartAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Tổng cộng</span>
                    <span className="text-xl font-semibold text-orange-600">
                      {formatPrice(cartAmount)}
                    </span>
                  </div>
                </div>

                <motion.button
                  whileTap={cart.length > 0 ? { scale: 0.98 } : {}}
                  disabled={cart.length === 0}
                  onClick={() => {
                    setShowCart(false);
                    setShowCheckout(true);
                  }}
                  className={`w-full py-4 rounded-xl font-medium shadow-lg flex items-center justify-center gap-2 transition-all ${
                    cart.length > 0
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-orange-500/30'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Xác nhận giỏ hàng
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkout Screen */}
      <AnimatePresence>
        {showCheckout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white z-50 flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowCheckout(false)}
                  className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center"
                >
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <h2 className="font-semibold">Xác nhận đặt món</h2>
                  <p className="text-xs text-orange-100">Bàn {tableInfo.tableNumber}</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto">
              {/* Order Items */}
              <div className="p-4">
                <h3 className="font-semibold mb-3">Món đã chọn</h3>
                <div className="space-y-2">
                  {cart.map(item => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 mb-1">
                          {item.quantity}x {item.name}
                        </div>
                        <div className="text-sm text-gray-500">{formatPrice(item.price)} / món</div>
                      </div>
                      <div className="font-semibold text-orange-600">
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="p-4 border-t border-gray-100">
                <label className="block font-semibold mb-2">Ghi chú cho nhà hàng</label>
                <textarea
                  placeholder="Ví dụ: Không cay, nhiều rau..."
                  rows={3}
                  value={orderNotes}
                  onChange={e => setOrderNotes(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none text-sm"
                />
              </div>

              {/* Summary */}
              <div className="p-4 bg-gray-50 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Tạm tính</span>
                  <span className="font-medium">{formatPrice(cartAmount)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Tổng cộng</span>
                  <span className="text-xl font-semibold text-orange-600">
                    {formatPrice(cartAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setShowCheckout(false);
                  setShowPayment(true);
                }}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-4 rounded-xl font-medium shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2"
              >
                Chọn phương thức thanh toán
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Payment Method Screen */}
      <AnimatePresence>
        {showPayment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white z-50 flex flex-col"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setShowPayment(false);
                    setShowCheckout(true);
                  }}
                  className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center"
                >
                  <ChevronRight className="w-5 h-5 rotate-180" />
                </button>
                <div>
                  <h2 className="font-semibold">Phương thức thanh toán</h2>
                  <p className="text-xs text-orange-100">Chọn cách thanh toán phù hợp</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-4">
              <div className="space-y-3">
                {/* MoMo Payment */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedPayment('momo')}
                  className={`w-full p-4 rounded-2xl border-2 transition-all ${
                    selectedPayment === 'momo'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        selectedPayment === 'momo' ? 'bg-pink-100' : 'bg-gray-100'
                      }`}
                    >
                      <Smartphone className="w-7 h-7 text-pink-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-900 mb-1">Ví MoMo</h3>
                      <p className="text-xs text-gray-500">Thanh toán nhanh qua ví điện tử MoMo</p>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        selectedPayment === 'momo'
                          ? 'border-orange-500 bg-orange-500'
                          : 'border-gray-300'
                      }`}
                    >
                      {selectedPayment === 'momo' && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                </motion.button>

                {/* Bank Transfer */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedPayment('bank')}
                  className={`w-full p-4 rounded-2xl border-2 transition-all ${
                    selectedPayment === 'bank'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        selectedPayment === 'bank' ? 'bg-blue-100' : 'bg-gray-100'
                      }`}
                    >
                      <CreditCard className="w-7 h-7 text-blue-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-900 mb-1">Chuyển khoản ngân hàng</h3>
                      <p className="text-xs text-gray-500">
                        Chuyển khoản qua Internet Banking hoặc QR
                      </p>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        selectedPayment === 'bank'
                          ? 'border-orange-500 bg-orange-500'
                          : 'border-gray-300'
                      }`}
                    >
                      {selectedPayment === 'bank' && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                </motion.button>

                {/* Cash Payment */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedPayment('cash')}
                  className={`w-full p-4 rounded-2xl border-2 transition-all ${
                    selectedPayment === 'cash'
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        selectedPayment === 'cash' ? 'bg-green-100' : 'bg-gray-100'
                      }`}
                    >
                      <Banknote className="w-7 h-7 text-green-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-gray-900 mb-1">Tiền mặt</h3>
                      <p className="text-xs text-gray-500">Thanh toán bằng tiền mặt khi nhận món</p>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        selectedPayment === 'cash'
                          ? 'border-orange-500 bg-orange-500'
                          : 'border-gray-300'
                      }`}
                    >
                      {selectedPayment === 'cash' && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </div>
                </motion.button>
              </div>

              {/* Order Summary */}
              <div className="mt-6 p-4 bg-gray-50 rounded-2xl space-y-3">
                <h3 className="font-semibold mb-2">Tóm tắt đơn hàng</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Bàn số</span>
                    <span className="font-medium">{tableInfo.tableNumber}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Số món</span>
                    <span className="font-medium">{cartTotal} món</span>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-200">
                    <span className="text-gray-600">Tạm tính</span>
                    <span className="font-medium">{formatPrice(cartAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                    <span className="font-semibold">Tổng cộng</span>
                    <span className="text-xl font-semibold text-orange-600">
                      {formatPrice(cartAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <motion.button
                whileTap={{ scale: 0.98 }}
                disabled={!selectedPayment}
                onClick={() => {
                  // Handle order submission with payment method
                  if (selectedPayment === 'momo') {
                    alert('Đang chuyển đến trang thanh toán MoMo...');
                  } else if (selectedPayment === 'bank') {
                    alert('Đang tạo QR code chuyển khoản...');
                  } else {
                    alert(`Đơn hàng đã được gửi!\nPhương thức: Tiền mặt`);
                  }
                  setCart([]);
                  setShowPayment(false);
                  setSelectedPayment('');
                  setOrderNotes('');
                }}
                className={`w-full py-4 rounded-xl font-medium shadow-lg flex items-center justify-center gap-2 transition-all ${
                  selectedPayment
                    ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-orange-500/30'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Check className="w-5 h-5" />
                Xác nhận đặt món
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            onClick={() => {
              setShowToast(false);
              setShowCart(true);
            }}
            className="fixed bottom-20 left-4 right-4 mx-auto max-w-md z-50 cursor-pointer"
          >
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl shadow-2xl shadow-orange-500/40 overflow-hidden">
              <div className="flex items-center gap-3 p-4">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
                  <Check className="w-5 h-5 text-orange-600" strokeWidth={3} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{toastMessage}</p>
                  <p className="text-xs text-orange-100 mt-0.5">Nhấn để xem giỏ hàng</p>
                </div>
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-2 rounded-xl">
                  <ShoppingCart className="w-4 h-4" />
                  <span className="font-semibold">{cartTotal}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
