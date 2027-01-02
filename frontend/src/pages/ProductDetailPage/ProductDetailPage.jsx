import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useCart } from '../../store/hooks/useCart';
import api from '../../services/api';
import listingService from '../../services/listingService';
import useSEO, { absoluteUrl, toPlainText, SITE_URL } from '../../hooks/useSEO';
import { listingSlug } from '../../utils/slug';
import './ProductDetailPage.css';

const formatPrice = (price, currency = 'KES') => {
  const num = typeof price === 'string' ? parseFloat(price) : price;
  if (price == null || isNaN(num)) return null;
  return `${currency} ${num.toLocaleString('en-KE')}`;
};

const parseImageList = (imageUrls, imageUrl) => {
  if (Array.isArray(imageUrls) && imageUrls.length) return imageUrls;
  if (typeof imageUrls === 'string' && imageUrls) {
    try {
      const parsed = JSON.parse(imageUrls);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch {
      return [imageUrls];
    }
  }
  return imageUrl ? [imageUrl] : [];
};

const ProductDetailPage = ({ kind = 'listing' }) => {
  const params = useParams();
  const { addToCart, openCartDrawer } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState('');
  const [imgIndex, setImgIndex] = useState(0);

  const param = kind === 'merch' ? params.id : params.slug;

  useEffect(() => {
    let cancelled = false;
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        if (kind === 'merch') {
          const res = await api.get(`/products/${param}`);
          const data = res.data?.data || res.data;
          if (!cancelled && data) {
            setProduct({
              kind: 'merch',
              id: data.id,
              name: data.name,
              description: data.description,
              image: data.image_url,
              price: data.price,
              originalPrice: null,
              currency: 'KES',
              category: data.category,
              location: null,
              stock: data.stock,
              brand: 'Trendorabay',
              sellerName: 'Trendorabay',
              storeSlug: null,
              showcase: false,
              listingType: 'product',
            });
          }
        } else {
          const res = await listingService.getPublicListing(param);
          const data = res?.data;
          if (!cancelled && data) {
            setProduct({
              kind: 'listing',
              id: data.id,
              slug: data.slug || listingSlug(data),
              name: data.title,
              description: data.description,
              image: data.image_url,
              images: parseImageList(data.image_urls, data.image_url),
              audio: data.audio_url,
              price: data.sale_price ?? data.price,
              originalPrice: data.sale_price ? data.price : null,
              currency: data.currency || 'KES',
              category: data.category,
              location: data.location,
              stock: null,
              brand: data.seller || 'Trendorabay',
              sellerName: data.seller,
              sellerType: data.seller_type,
              storeSlug: data.store_slug,
              sellerLogo: data.seller_logo,
              whatsapp: data.seller_whatsapp || data.seller_phone || '',
              phone: data.seller_phone || '',
              showcase: !!data.showcase,
              listingType: data.listing_type,
            });
          }
        }
      } catch (err) {
        if (!cancelled) setError(err?.response?.status === 404 ? 'Product not found' : 'Failed to load product');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchProduct();
    return () => { cancelled = true; };
  }, [param, kind]);

  useEffect(() => {
    setImgIndex(0);
  }, [product?.id]);

  const canonicalPath = useMemo(() => {
    if (!product) return kind === 'merch' ? `/merch/${param}` : `/product/${param}`;
    return kind === 'merch' ? `/merch/${product.id}` : `/product/${product.slug}`;
  }, [product, kind, param]);

  const galleryImages = product?.images?.length ? product.images : (product?.image ? [product.image] : []);
  const imageUrl = absoluteUrl(galleryImages[imgIndex] || product?.image);
  const price = product ? formatPrice(product.price, product.currency) : null;
  const originalPrice = product?.originalPrice != null ? formatPrice(product.originalPrice, product.currency) : null;
  const inStock = product ? (product.kind === 'merch' ? (product.stock ?? 0) > 0 : true) : false;

  const waNumber = (product?.whatsapp || '').replace(/[^\d]/g, '');
  const waMessage = product
    ? product.showcase || product.listingType === 'service'
      ? `Hi ${product.sellerName || 'there'}! I saw "${product.name}" on Trendorabay and I'd love to know more.`
      : `Hi ${product.sellerName || 'there'}! I'm interested in "${product.name}"${price ? ` (${price})` : ''} on Trendorabay. Is it still available?`
    : '';
  const waLink = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}` : null;

  const shareUrl = `${window.location.origin}${canonicalPath}`;
  const shareProduct = async () => {
    const sharePayload = {
      title: product?.name ? `${product.name} | Trendorabay` : 'Product | Trendorabay',
      text: product?.name || '',
      url: shareUrl,
    };
    try {
      if (navigator.share) {
        await navigator.share(sharePayload);
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setToast('Link copied');
      setTimeout(() => setToast(''), 2000);
    } catch { /* user dismissed or clipboard blocked */ }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      id: `${product.kind}-${product.id}`,
      name: product.name,
      price: product.price,
      image: product.image,
      size: '',
      color: '',
      quantity: 1,
    });
    openCartDrawer?.();
  };

  const seoJsonLd = useMemo(() => {
    if (!product) return null;
    const offerPrice = product.price != null ? Number(product.price) : 0;
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: toPlainText(product.description, 160),
      image: imageUrl ? [imageUrl] : undefined,
      brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
      offers: {
        '@type': 'Offer',
        url: `${SITE_URL}${canonicalPath}`,
        price: offerPrice,
        priceCurrency: product.currency || 'KES',
        availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: product.sellerName
          ? { '@type': 'Organization', name: product.sellerName }
          : undefined,
      },
    };
  }, [product, imageUrl, canonicalPath, inStock]);

  useSEO({
    title: product?.name ? `${product.name} | Trendorabay` : 'Product | Trendorabay',
    description: product ? toPlainText(product.description) || `${product.name} — shop on Trendorabay` : undefined,
    path: canonicalPath,
    image: imageUrl,
    jsonLd: seoJsonLd,
  });

  if (loading) {
    return (
      <div className="pdp-page">
        <div className="pdp-container">
          <div className="pdp-loading">Loading product…</div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="pdp-page">
        <div className="pdp-container">
          <div className="pdp-error">
            <h1>{error || 'Product not found'}</h1>
            <p>This product may have been removed or the link is incorrect.</p>
            <Link to="/marketplace" className="pdp-btn pdp-btn-solid">Back to Marketplace</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pdp-page">
      <div className="pdp-container">
        <nav className="pdp-breadcrumb">
          <Link to="/marketplace">Marketplace</Link>
          {product.category && <span> / {product.category}</span>}
          <span> / {product.name}</span>
        </nav>

        <div className="pdp-grid">
          <div className="pdp-media">
            {imageUrl ? (
              <img src={imageUrl} alt={product.name} />
            ) : (
              <div className="pdp-no-image">No image</div>
            )}
            {galleryImages.length > 1 && (
              <div className="pdp-thumbs">
                {galleryImages.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    className={`pdp-thumb ${i === imgIndex ? 'active' : ''}`}
                    onClick={() => setImgIndex(i)}
                  >
                    <img src={absoluteUrl(src)} alt={`${product.name} ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pdp-info">
            {product.category && <div className="pdp-category">{product.category}</div>}
            <h1 className="pdp-title">{product.name}</h1>

            <div className="pdp-price-row">
              {product.showcase ? (
                <span className="pdp-showcase">Showcase — price on enquiry</span>
              ) : (
                <>
                  {price && <span className="pdp-price">{price}</span>}
                  {originalPrice && originalPrice !== price && (
                    <span className="pdp-was">{originalPrice}</span>
                  )}
                </>
              )}
              <span className={`pdp-stock ${inStock ? 'in' : 'out'}`}>
                {product.showcase ? 'Enquire' : inStock ? 'In stock' : 'Out of stock'}
              </span>
            </div>

            {product.audio && (
              <div className="pdp-audio">
                <span className="pdp-audio-label">Audio preview</span>
                <audio src={product.audio} controls preload="metadata" />
              </div>
            )}

            {product.description && (
              <div className="pdp-description">{product.description}</div>
            )}

            <div className="pdp-meta">
              {product.location && <span><MapPin size={12} style={{ verticalAlign: 'text-bottom' }} /> {product.location}</span>}
              {product.listingType === 'service' && <span>🛠 Service</span>}
              {product.brand && product.kind === 'merch' && <span>🏷 {product.brand}</span>}
            </div>

            {product.sellerName && (
              <Link to={product.storeSlug ? `/store/${product.storeSlug}` : '/marketplace'} className="pdp-seller">
                {product.sellerLogo ? (
                  <img src={product.sellerLogo} alt={product.sellerName} />
                ) : (
                  <span className="pdp-seller-initial">{product.sellerName[0]?.toUpperCase()}</span>
                )}
                <span>
                  <small>Sold by</small>
                  <strong>{product.sellerName}</strong>
                </span>
                {product.storeSlug && <span className="pdp-seller-link">Visit store →</span>}
              </Link>
            )}

            <div className="pdp-actions">
              {waLink && (
                <a className="pdp-btn pdp-btn-wa" href={waLink} target="_blank" rel="noreferrer">
                  {product.showcase || product.listingType === 'service' ? 'Enquire on WhatsApp' : 'Buy on WhatsApp'}
                </a>
              )}
              {!product.showcase && product.price != null && product.kind === 'listing' && product.listingType !== 'service' && (
                <button className="pdp-btn pdp-btn-solid" onClick={handleAddToCart}>
                  Add to Cart
                </button>
              )}
              {product.kind === 'merch' && inStock && (
                <button className="pdp-btn pdp-btn-solid" onClick={handleAddToCart}>
                  Add to Cart
                </button>
              )}
              <button className="pdp-btn pdp-btn-outline" onClick={shareProduct}>
                Share
              </button>
            </div>

            {product.kind === 'merch' && (
              <p className="pdp-note">Official Trendorabay merchandise — every purchase supports creators and community programmes.</p>
            )}
          </div>
        </div>
      </div>

      {toast && <div className="pdp-toast">{toast}</div>}
    </div>
  );
};

export default ProductDetailPage;
