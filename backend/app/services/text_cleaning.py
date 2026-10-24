import re
import html

ZERO_WIDTH = re.compile(r"[\u200B-\u200F\u00AD\u034F\uFEFF]")


def clean_text(raw: str) -> str:
    """Turn raw email body (possibly HTML) into readable plain text."""
    if not raw:
        return ""

    text = raw
    # Remove style/script blocks entirely
    text = re.sub(r"(?is)<(style|script).*?>.*?</\1>", " ", text)
    # Remove HTML comments, including Outlook conditionals like <!--[if mso]>
    text = re.sub(r"(?s)<!--.*?-->", " ", text)
    text = re.sub(r"(?is)<!\[if.*?\]>|<!\[endif\]>", " ", text)
    # Remove remaining tags
    text = re.sub(r"(?s)<[^>]+>", " ", text)
    # Decode entities like &#39; and &amp;
    text = html.unescape(text)
    # Remove tracking links in the form "( https://... )" and bare long URLs
    text = re.sub(r"\(\s*https?://[^\s)]+\s*\)", " ", text)
    text = re.sub(r"https?://\S{60,}", " ", text)
    # Remove invisible padding characters, collapse whitespace
    text = ZERO_WIDTH.sub("", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()