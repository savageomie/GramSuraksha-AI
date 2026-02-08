import hashlib
import logging
from functools import lru_cache
from typing import Optional, Dict, Any
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class ResponseCache:
    """
    In-memory LRU cache for AI responses and transliteration results.
    """
    def __init__(self, max_size: int = 1000, ttl_hours: int = 1):
        self.max_size = max_size
        self.ttl = timedelta(hours=ttl_hours)
        self.cache: Dict[str, Dict[str, Any]] = {}
        
    def _generate_key(self, text: str, language: str, cache_type: str = "chat") -> str:
        """Generate cache key from text and language."""
        content = f"{cache_type}:{language}:{text}"
        return hashlib.md5(content.encode()).hexdigest()
    
    def get(self, text: str, language: str, cache_type: str = "chat") -> Optional[Any]:
        """Retrieve cached response if exists and not expired."""
        key = self._generate_key(text, language, cache_type)
        
        if key in self.cache:
            entry = self.cache[key]
            if datetime.now() - entry['timestamp'] < self.ttl:
                logger.info(f"✅ Cache HIT for {cache_type}: {text[:30]}...")
                return entry['value']
            else:
                # Expired, remove it
                del self.cache[key]
                logger.info(f"⏰ Cache EXPIRED for {cache_type}: {text[:30]}...")
        
        logger.info(f"❌ Cache MISS for {cache_type}: {text[:30]}...")
        return None
    
    def set(self, text: str, language: str, value: Any, cache_type: str = "chat"):
        """Store response in cache."""
        key = self._generate_key(text, language, cache_type)
        
        # Implement simple LRU by removing oldest if at capacity
        if len(self.cache) >= self.max_size:
            oldest_key = min(self.cache.keys(), key=lambda k: self.cache[k]['timestamp'])
            del self.cache[oldest_key]
            logger.info(f"🗑️ Cache EVICTED oldest entry")
        
        self.cache[key] = {
            'value': value,
            'timestamp': datetime.now()
        }
        logger.info(f"💾 Cache STORED for {cache_type}: {text[:30]}...")
    
    def clear(self):
        """Clear all cache entries."""
        self.cache.clear()
        logger.info("🧹 Cache CLEARED")
    
    def get_stats(self) -> Dict[str, int]:
        """Get cache statistics."""
        return {
            'size': len(self.cache),
            'max_size': self.max_size
        }

# Global cache instances
chat_cache = ResponseCache(max_size=1000, ttl_hours=1)
transliteration_cache = ResponseCache(max_size=5000, ttl_hours=24)
