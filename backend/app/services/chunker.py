import re
from typing import List

def chunk_text(text: str, target_chunk_size: int = 600, overlap: int = 50) -> List[str]:
    """
    Splits text into chunks of approximately `target_chunk_size` words (proxy for tokens).
    Ensures chunks do not break mid-sentence.
    """
    # Simple sentence splitting using regex (imperfect but generally sufficient for English policies)
    sentences = re.split(r'(?<=[.!?])\s+', text)
    
    chunks = []
    current_chunk = []
    current_length = 0
    
    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue
            
        word_count = len(sentence.split())
        
        if current_length + word_count > target_chunk_size:
            # Finalize current chunk
            if current_chunk:
                chunks.append(" ".join(current_chunk))
                
                # Handle overlap (keep last few sentences)
                # Simple overlapping strategy: keep last 10% or just last sentence
                # For strict requirements we might need more complex logic
                overlap_buffer = []
                overlap_count = 0
                for s in reversed(current_chunk):
                   s_len = len(s.split())
                   if overlap_count + s_len < overlap:
                       overlap_buffer.insert(0, s)
                       overlap_count += s_len
                   else:
                       break
                
                current_chunk = list(overlap_buffer)
                current_length = overlap_count
            
        current_chunk.append(sentence)
        current_length += word_count
        
    if current_chunk:
        chunks.append(" ".join(current_chunk))
        
    return chunks
