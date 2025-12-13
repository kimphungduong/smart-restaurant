import { useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  Check,
  ChevronRight,
  Clock,
  CreditCard,
  Flame,
  Globe,
  Grid3x3,
  List,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  Smartphone,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ImageWithFallback } from '@/lib/image-with-fallback';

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
  availableQuantity: number;
}

interface CartItem extends MenuItem {
  quantity: number;
}

interface CustomerMenuProps {
  selectedLanguage: string;
  onChangeLanguage: () => void;
}

// Categories
const CATEGORIES = ['Tất Cả', 'Khai Vị', 'Món Chính', 'Tráng Miệng', 'Đồ Uống'];

// Mock menu data
const MOCK_MENU: MenuItem[] = [
  {
    id: '1',
    name: 'Phở Bò Tái',
    nameEn: 'Rare Beef Pho',
    description: 'Phở bò truyền thống với thịt bò tái mềm, nước dùng thơm ngon',
    price: 65000,
    image: 'vietnamese pho beef noodle soup',
    category: 'Món Chính',
    rating: 4.8,
    prepTime: '15-20 phút',
    isAvailable: true,
    isPopular: true,
    availableQuantity: 25,
  },
  {
    id: '2',
    name: 'Bún Chả Hà Nội',
    nameEn: 'Hanoi Grilled Pork with Noodles',
    description: 'Bún chả thơm lừng với thịt nướng thơm phức, nước chấm chua ngọt đậm đà',
    price: 55000,
    image: 'bun cha hanoi grilled pork',
    category: 'Món Chính',
    rating: 4.7,
    prepTime: '12-15 phút',
    isAvailable: true,
    isPopular: true,
    availableQuantity: 15,
  },
  {
    id: '3',
    name: 'Gỏi Cuốn Tôm Thịt',
    nameEn: 'Fresh Spring Rolls',
    description: 'Gỏi cuốn tươi mát với tôm, thịt và rau thơm, chấm nước sốt đậu phộng',
    price: 40000,
    image: 'vietnamese fresh spring rolls',
    category: 'Khai Vị',
    rating: 4.6,
    prepTime: '5-8 phút',
    isAvailable: true,
    availableQuantity: 30,
  },
  {
    id: '4',
    name: 'Cơm Tấm Sườn Bì Chả',
    nameEn: 'Broken Rice with Pork Chop',
    description: 'Cơm tấm với sườn nướng giòn, bì thơm và chả trứng đặc biệt',
    price: 50000,
    image: 'com tam broken rice pork chop',
    category: 'Món Chính',
    rating: 4.9,
    prepTime: '10-12 phút',
    isAvailable: true,
    isPopular: true,
    availableQuantity: 20,
  },
  {
    id: '5',
    name: 'Trà Đá Chanh',
    nameEn: 'Iced Lemon Tea',
    description: 'Trà đá chanh tươi mát, giải nhiệt tuyệt vời',
    price: 15000,
    image: 'iced lemon tea vietnamese',
    category: 'Đồ Uống',
    rating: 4.5,
    prepTime: '2-3 phút',
    isAvailable: true,
    availableQuantity: 50,
  },
  {
    id: '6',
    name: 'Cà Phê Sữa Đá',
    nameEn: 'Vietnamese Iced Coffee',
    description: 'Cà phê phin truyền thống với sữa đặc, đá mát lạnh',
    price: 25000,
    image: 'vietnamese iced coffee',
    category: 'Đồ Uống',
    rating: 4.8,
    prepTime: '5-7 phút',
    isAvailable: true,
    isPopular: true,
    availableQuantity: 35,
  },
  {
    id: '7',
    name: 'Chả Giò Chiên',
    nameEn: 'Crispy Spring Rolls',
    description: 'Chả giò giòn rụm với nhân thịt, mộc nhĩ và rau củ',
    price: 45000,
    image: 'vietnamese fried spring rolls',
    category: 'Khai Vị',
    rating: 4.7,
    prepTime: '8-10 phút',
    isAvailable: true,
    availableQuantity: 12,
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
    availableQuantity: 18,
  },
  {
    id: '9',
    name: 'Nem Lụi Nướng',
    nameEn: 'Grilled Fermented Pork Rolls',
    description: 'Nem lụi nướng thơm phức, ăn kèm bánh tráng, rau sống và nước chấm đặc biệt',
    price: 45000,
    image: 'vietnamese grilled pork skewers',
    category: 'Khai Vị',
    rating: 4.9,
    prepTime: '12-15 phút',
    isAvailable: true,
    isPopular: true,
    availableQuantity: 3,
  },
  {
    id: '10',
    name: 'Bánh Xèo Miền Tây',
    nameEn: 'Crispy Vietnamese Crepe',
    description: 'Bánh xèo giòn rụm, nhân tôm thịt đầy đặn, ăn kèm rau sống và nước mắm chua ngọt',
    price: 55000,
    image: 'banh xeo vietnamese crepe',
    category: 'Món Chính',
    rating: 4.7,
    prepTime: '15-18 phút',
    isAvailable: true,
    availableQuantity: 2,
  },
];

export default function CustomerMenu({ selectedLanguage, onChangeLanguage }: CustomerMenuProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('Tất Cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<string>('');
  const [orderNotes, setOrderNotes] = useState('');
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastTimeout, setToastTimeout] = useState<NodeJS.Timeout | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [showQuantityAlert, setShowQuantityAlert] = useState(false);
  const [quantityAlertData, setQuantityAlertData] = useState<{
    itemName: string;
    available: number;
  } | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState({
    minRating: 0,
    maxPrepTime: 30,
    maxPrice: 100000,
    popularOnly: false,
    inStockOnly: false,
  });
  // Temporary filters for editing before applying
  const [tempFilters, setTempFilters] = useState(filters);
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);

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

    // Apply filters
    const matchRating = item.rating >= filters.minRating;

    const matchPrepTime = parseInt(item.prepTime) <= filters.maxPrepTime;

    const matchPrice = item.price <= filters.maxPrice;

    const matchPopular = !filters.popularOnly || item.isPopular;

    const matchStock = !filters.inStockOnly || item.availableQuantity > 0;

    return (
      matchCategory &&
      matchSearch &&
      matchRating &&
      matchPrepTime &&
      matchPrice &&
      matchPopular &&
      matchStock
    );
  });

  // Add to cart
  const addToCart = (item: MenuItem, quantity: number = 1) => {
    // Check available quantity
    const currentInCart = cart.find(i => i.id === item.id)?.quantity || 0;
    const totalAfterAdd = currentInCart + quantity;

    if (totalAfterAdd > item.availableQuantity) {
      // Clear previous timeout if exists
      if (toastTimeout) {
        clearTimeout(toastTimeout);
      }

      // Show error toast
      setToastMessage(`⚠️ Chỉ còn ${item.availableQuantity} phần "${item.name}"`);
      setShowToast(true);

      // Auto hide after 3 seconds
      const timeout = setTimeout(() => {
        setShowToast(false);
      }, 3000);
      setToastTimeout(timeout);
      return;
    }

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
    setToastMessage(`✓ Đã thêm ${item.name} vào giỏ hàng`);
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

            // Check if exceeds available quantity
            const menuItem = MOCK_MENU.find(m => m.id === itemId);
            if (menuItem && newQuantity > menuItem.availableQuantity) {
              // Show quantity alert modal
              setQuantityAlertData({
                itemName: menuItem.name,
                available: menuItem.availableQuantity,
              });
              setShowQuantityAlert(true);

              return item; // Don't update quantity
            }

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
                <Flame className="w-4 h-4" />
                <h1 className="font-semibold">{tableInfo.restaurantName}</h1>
              </div>
              <div className="flex items-center gap-3 text-xs text-orange-100">
                <div className="flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  <span>Bàn {tableInfo.tableNumber}</span>
                </div>
                <span>•</span>
                <span>{tableInfo.location}</span>
              </div>
            </div>

            {/* Language & Cart Icons */}
            <div className="flex items-center gap-2 ml-3">
              {/* Language Switcher */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={onChangeLanguage}
                className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center"
              >
                <Globe className="w-5 h-5" />
              </motion.button>

              {/* Cart Icon */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowCart(true)}
                className="relative w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center"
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

            {/* Filter Button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setTempFilters(filters); // Sync temp filters with current filters
                setShowFilter(true);
              }}
              className="relative w-10 h-10 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-center"
            >
              <SlidersHorizontal
                className={`w-4 h-4 ${activeFiltersCount > 0 ? 'text-orange-600' : 'text-gray-600'}`}
              />
              {activeFiltersCount > 0 && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 text-white rounded-full flex items-center justify-center text-[10px] font-semibold">
                  {activeFiltersCount}
                </div>
              )}
            </motion.button>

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
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-full transition-colors relative z-10 ${
                  viewMode === 'grid' ? 'text-orange-600' : 'text-gray-400'
                }`}
              >
                <Grid3x3 className="w-4 h-4" />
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
              onClick={() => {
                setSelectedItem(item);
                setSelectedQuantity(1); // Reset quantity when opening modal
              }}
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
                      <div className="flex items-center gap-1.5 text-[10px] flex-wrap">
                        <div className="flex items-center gap-0.5 text-gray-400">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span>{item.rating}</span>
                        </div>
                        <span className="text-gray-400">•</span>
                        <div className="flex items-center gap-0.5 text-gray-400">
                          <Clock className="w-3 h-3" />
                          <span className="whitespace-nowrap">{item.prepTime}</span>
                        </div>
                        <span className="text-gray-400">•</span>
                        {/* Availability badge inline */}
                        {item.availableQuantity <= 10 ? (
                          <span
                            className={`inline-flex items-center gap-0.5 font-medium px-1.5 py-0.5 rounded-md ${
                              item.availableQuantity <= 3
                                ? 'bg-red-50 text-red-600'
                                : item.availableQuantity <= 5
                                  ? 'bg-orange-50 text-orange-600'
                                  : 'bg-gray-50 text-gray-600'
                            }`}
                          >
                            Còn {item.availableQuantity}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 text-green-600 font-medium bg-green-50 px-1.5 py-0.5 rounded-md">
                            Còn {item.availableQuantity}
                          </span>
                        )}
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
              onClick={() => {
                setSelectedItem(item);
                setSelectedQuantity(1); // Reset quantity when opening modal
              }}
              className="bg-white rounded-xl shadow-sm overflow-hidden active:scale-98 transition-transform"
            >
              {/* Image */}
              <div className="relative">
                <div className="w-full aspect-[4/3] bg-gray-100">
                  <ImageWithFallback
                    src={`https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400`}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                {item.isPopular && (
                  <div className="absolute top-1.5 right-1.5 bg-orange-500 text-white text-[9px] px-1.5 py-0.5 rounded-full font-medium shadow-lg">
                    Hot
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-2.5">
                <div className="flex items-start justify-between gap-1.5 mb-0.5">
                  <h3 className="font-semibold text-xs text-gray-900 line-clamp-1 flex-1">
                    {item.name}
                  </h3>
                  {/* Availability badge next to title */}
                  {item.availableQuantity <= 10 ? (
                    <span
                      className={`inline-flex items-center gap-0.5 text-[9px] font-medium px-1.5 py-0.5 rounded-md flex-shrink-0 ${
                        item.availableQuantity <= 3
                          ? 'bg-red-50 text-red-600'
                          : item.availableQuantity <= 5
                            ? 'bg-orange-50 text-orange-600'
                            : 'bg-gray-50 text-gray-600'
                      }`}
                    >
                      Còn {item.availableQuantity}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-0.5 text-[9px] text-green-600 font-medium bg-green-50 px-1.5 py-0.5 rounded-md flex-shrink-0">
                      Còn {item.availableQuantity}
                    </span>
                  )}
                </div>

                <p className="text-[9px] text-gray-400 mb-1.5 line-clamp-1">{item.nameEn}</p>

                <div className="flex items-center gap-1 mb-2 text-[9px] text-gray-400">
                  <div className="flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />
                    <span>{item.rating}</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-0.5">
                    <Clock className="w-2.5 h-2.5" />
                    <span className="line-clamp-1">{item.prepTime}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="text-orange-600 font-semibold text-xs">
                      {formatPrice(item.price)}
                    </div>
                  </div>

                  {/* Add to Cart Button */}
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={e => {
                      e.stopPropagation();
                      addToCart(item);
                    }}
                    className="w-8 h-8 bg-orange-500 text-white rounded-lg flex items-center justify-center shadow-md shadow-orange-500/30 active:shadow-sm transition-shadow flex-shrink-0"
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

                  <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100 flex-wrap">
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
                    {/* Availability badge */}
                    <div className="flex items-center gap-1.5 text-sm">
                      {selectedItem.availableQuantity <= 10 ? (
                        <div
                          className={`flex items-center gap-1 px-2 py-1 rounded-lg ${
                            selectedItem.availableQuantity <= 3
                              ? 'bg-red-50'
                              : selectedItem.availableQuantity <= 5
                                ? 'bg-orange-50'
                                : 'bg-gray-50'
                          }`}
                        >
                          <span
                            className={`text-xs font-medium ${
                              selectedItem.availableQuantity <= 3
                                ? 'text-red-600'
                                : selectedItem.availableQuantity <= 5
                                  ? 'text-orange-600'
                                  : 'text-gray-600'
                            }`}
                          >
                            Còn {selectedItem.availableQuantity}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-lg">
                          <span className="text-xs font-medium text-green-600">
                            Còn {selectedItem.availableQuantity}
                          </span>
                        </div>
                      )}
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
                {/* Quantity Selector */}
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm text-gray-600">Số lượng</span>
                  <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-1">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setSelectedQuantity(Math.max(1, selectedQuantity - 1))}
                      disabled={selectedQuantity <= 1}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                        selectedQuantity <= 1
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-white text-gray-900 shadow-sm border border-gray-200'
                      }`}
                    >
                      <Minus className="w-4 h-4" />
                    </motion.button>
                    <span className="w-10 text-center font-semibold text-gray-900">
                      {selectedQuantity}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        const currentInCart =
                          cart.find(i => i.id === selectedItem.id)?.quantity || 0;
                        if (currentInCart + selectedQuantity >= selectedItem.availableQuantity) {
                          // Show alert
                          setQuantityAlertData({
                            itemName: selectedItem.name,
                            available: selectedItem.availableQuantity,
                          });
                          setShowQuantityAlert(true);
                        } else {
                          setSelectedQuantity(selectedQuantity + 1);
                        }
                      }}
                      className="w-9 h-9 bg-orange-500 text-white rounded-lg flex items-center justify-center shadow-sm shadow-orange-500/30"
                    >
                      <Plus className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="text-xs text-gray-500 mb-0.5">Tổng tiền</div>
                    <div className="font-semibold text-orange-600">
                      {formatPrice(selectedItem.price * selectedQuantity)}
                    </div>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      addToCart(selectedItem, selectedQuantity);
                      setSelectedItem(null);
                      setSelectedQuantity(1);
                    }}
                    className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-3.5 rounded-xl font-medium shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Thêm vào giỏ
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Drawer */}
      <AnimatePresence>
        {showFilter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowFilter(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="absolute inset-x-0 bottom-0 bg-white rounded-t-3xl max-h-[85vh] flex flex-col"
            >
              {/* Header */}
              <div className="p-5 pb-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900">Bộ lọc</h2>
                  <button
                    onClick={() => setShowFilter(false)}
                    className="w-9 h-9 bg-gray-100 rounded-xl flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-gray-500 mt-1">Tìm món ăn phù hợp với bạn</p>
              </div>

              {/* Filter Content */}
              <div className="flex-1 overflow-auto p-5 space-y-6">
                {/* Rating Filter */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      Đánh giá tối thiểu
                    </h3>
                    <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-full">
                      <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-semibold text-gray-900">
                        {tempFilters.minRating === 0 ? 'Tất cả' : tempFilters.minRating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  {/* Custom Range Slider */}
                  <div className="relative px-1">
                    <input
                      type="range"
                      min="0"
                      max="5"
                      step="0.5"
                      value={tempFilters.minRating}
                      onChange={e =>
                        setTempFilters({ ...tempFilters, minRating: parseFloat(e.target.value) })
                      }
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-orange"
                      style={{
                        background: `linear-gradient(to right, #f97316 0%, #f97316 ${(tempFilters.minRating / 5) * 100}%, #e5e7eb ${(tempFilters.minRating / 5) * 100}%, #e5e7eb 100%)`,
                      }}
                    />
                    {/* Star markers */}
                    <div className="flex justify-between mt-2 px-0.5">
                      {[0, 1, 2, 3, 4, 5].map(val => (
                        <div key={val} className="flex flex-col items-center">
                          <div
                            className={`text-xs font-medium ${tempFilters.minRating >= val ? 'text-orange-600' : 'text-gray-400'}`}
                          >
                            {val}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Prep Time Filter */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-orange-600" />
                      Thời gian tối đa
                    </h3>
                    <div className="flex items-center gap-1 bg-orange-50 px-3 py-1 rounded-full">
                      <Clock className="w-3.5 h-3.5 text-orange-600" />
                      <span className="text-sm font-semibold text-gray-900">
                        {tempFilters.maxPrepTime >= 30
                          ? 'Không giới hạn'
                          : `${tempFilters.maxPrepTime} phút`}
                      </span>
                    </div>
                  </div>

                  {/* Custom Range Slider */}
                  <div className="relative px-1">
                    <input
                      type="range"
                      min="5"
                      max="30"
                      step="5"
                      value={tempFilters.maxPrepTime}
                      onChange={e =>
                        setTempFilters({ ...tempFilters, maxPrepTime: parseInt(e.target.value) })
                      }
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-orange"
                      style={{
                        background: `linear-gradient(to right, #f97316 0%, #f97316 ${((tempFilters.maxPrepTime - 5) / 25) * 100}%, #e5e7eb ${((tempFilters.maxPrepTime - 5) / 25) * 100}%, #e5e7eb 100%)`,
                      }}
                    />
                    {/* Time markers */}
                    <div className="flex justify-between mt-2 px-0.5">
                      {[5, 10, 15, 20, 25, 30].map(val => (
                        <div
                          key={val}
                          className={`text-xs font-medium ${tempFilters.maxPrepTime >= val ? 'text-orange-600' : 'text-gray-400'}`}
                        >
                          {val === 30 ? '30+' : val}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Price Filter */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                      <span className="text-lg">💰</span>
                      Giá tối đa
                    </h3>
                    <div className="bg-green-50 px-3 py-1 rounded-full">
                      <span className="text-sm font-semibold text-green-700">
                        {tempFilters.maxPrice >= 100000
                          ? 'Không giới hạn'
                          : new Intl.NumberFormat('vi-VN').format(tempFilters.maxPrice) + '₫'}
                      </span>
                    </div>
                  </div>

                  {/* Custom Range Slider */}
                  <div className="relative px-1">
                    <input
                      type="range"
                      min="10000"
                      max="100000"
                      step="10000"
                      value={tempFilters.maxPrice}
                      onChange={e =>
                        setTempFilters({ ...tempFilters, maxPrice: parseInt(e.target.value) })
                      }
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-green"
                      style={{
                        background: `linear-gradient(to right, #22c55e 0%, #22c55e ${((tempFilters.maxPrice - 10000) / 90000) * 100}%, #e5e7eb ${((tempFilters.maxPrice - 10000) / 90000) * 100}%, #e5e7eb 100%)`,
                      }}
                    />
                    {/* Price markers */}
                    <div className="flex justify-between mt-2 px-0.5">
                      {[10, 30, 50, 70, 100].map(val => (
                        <div
                          key={val}
                          className={`text-[10px] font-medium ${tempFilters.maxPrice >= val * 1000 ? 'text-green-600' : 'text-gray-400'}`}
                        >
                          {val}K
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Quick Filters */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Lọc nhanh</h3>
                  <div className="space-y-3">
                    {/* Popular Only */}
                    <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 border border-orange-100">
                      <div className="flex items-center justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Flame className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-gray-900">Món phổ biến</div>
                            <p className="text-xs text-gray-600 mt-0.5">
                              Chỉ hiển thị các món được đặt nhiều nhất
                            </p>
                          </div>
                        </div>

                        {/* Toggle Switch */}
                        <button
                          onClick={() =>
                            setTempFilters({
                              ...tempFilters,
                              popularOnly: !tempFilters.popularOnly,
                            })
                          }
                          className={`relative w-12 h-6 rounded-full transition-all duration-300 flex-shrink-0 ml-3 ${
                            tempFilters.popularOnly
                              ? 'bg-gradient-to-r from-orange-500 to-red-500'
                              : 'bg-gray-300'
                          }`}
                        >
                          <motion.div
                            animate={{ x: tempFilters.popularOnly ? 24 : 0 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md"
                          />
                        </button>
                      </div>
                    </div>

                    {/* In Stock Only */}
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
                      <div className="flex items-center justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center flex-shrink-0">
                            <Check className="w-5 h-5 text-white" strokeWidth={3} />
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-gray-900">Còn hàng</div>
                            <p className="text-xs text-gray-600 mt-0.5">
                              Ẩn các món đã hết trong kho
                            </p>
                          </div>
                        </div>

                        {/* Toggle Switch */}
                        <button
                          onClick={() =>
                            setTempFilters({
                              ...tempFilters,
                              inStockOnly: !tempFilters.inStockOnly,
                            })
                          }
                          className={`relative w-12 h-6 rounded-full transition-all duration-300 flex-shrink-0 ml-3 ${
                            tempFilters.inStockOnly
                              ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                              : 'bg-gray-300'
                          }`}
                        >
                          <motion.div
                            animate={{ x: tempFilters.inStockOnly ? 24 : 0 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md"
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-5 border-t border-gray-100 bg-white space-y-2">
                <div className="flex items-center gap-2">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      // Reset temp filters to default
                      setTempFilters({
                        minRating: 0,
                        maxPrepTime: 30,
                        maxPrice: 100000,
                        popularOnly: false,
                        inStockOnly: false,
                      });
                    }}
                    className="flex-1 py-3 px-4 rounded-xl border-2 border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    Đặt lại
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      // Apply temp filters to actual filters
                      setFilters(tempFilters);

                      // Count active filters
                      let count = 0;
                      if (tempFilters.minRating > 0) count++;
                      if (tempFilters.maxPrepTime < 30) count++;
                      if (tempFilters.maxPrice < 100000) count++;
                      if (tempFilters.popularOnly) count++;
                      if (tempFilters.inStockOnly) count++;
                      setActiveFiltersCount(count);

                      setShowFilter(false);
                    }}
                    className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-medium shadow-lg shadow-orange-500/30"
                  >
                    Áp dụng
                  </motion.button>
                </div>
                {activeFiltersCount > 0 && (
                  <p className="text-xs text-center text-gray-500">
                    {activeFiltersCount} bộ lọc đang được áp dụng
                  </p>
                )}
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

      {/* Quantity Alert Modal */}
      <AnimatePresence>
        {showQuantityAlert && quantityAlertData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowQuantityAlert(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden"
            >
              {/* Icon */}
              <div className="bg-gradient-to-br from-orange-50 to-red-50 p-6 flex justify-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 15 }}
                  className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center shadow-2xl shadow-orange-500/40"
                >
                  <AlertTriangle className="w-10 h-10 text-white" strokeWidth={2.5} />
                </motion.div>
              </div>

              {/* Content */}
              <div className="p-6 text-center">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Món sắp hết!</h3>
                <p className="text-gray-600 mb-1">
                  <span className="font-medium text-gray-900">{quantityAlertData.itemName}</span>
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  Chỉ còn{' '}
                  <span className="font-semibold text-orange-600">
                    {quantityAlertData.available} phần
                  </span>{' '}
                  trong kho
                </p>

                {/* Button */}
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowQuantityAlert(false)}
                  className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3.5 rounded-xl font-medium shadow-lg shadow-orange-500/30"
                >
                  Đã hiểu
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
