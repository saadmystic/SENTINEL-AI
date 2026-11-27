
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from urllib.parse import urlparse
import ipaddress
import re
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=GEMINI_API_KEY)

app = FastAPI(
    title="SENTINEL AI",
    description="AI-powered cybersecurity assistant",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    os.getenv("FRONTEND_URL", "")
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class URLScanRequest(BaseModel):
    url: str
    
class MessageScanRequest(BaseModel):
    message: str
class ChatMessage(BaseModel):
    role: str
    content: str

class AssistantRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []
@app.get("/")
def home():
    return {
        "message": "SENTINEL AI backend is running",
        "status": "online"
    }

@app.get("/api/health")
def health_check():
    return {
        "system": "SENTINEL AI",
        "status": "operational",
        "version": "1.0.0"
    }

@app.post("/api/scan/url")
def scan_url(request: URLScanRequest):
    raw_url = request.url.strip()

    if not raw_url or len(raw_url) > 2048:
        return {
            "success": False,
            "error": "Please enter a valid URL (maximum 2048 characters)."
        }

    if not re.match(r"^https?://", raw_url, re.IGNORECASE):
        raw_url = "https://" + raw_url

    try:
        parsed = urlparse(raw_url)
        hostname = parsed.hostname

        if parsed.scheme not in ("http", "https") or not hostname:
            raise ValueError("Invalid URL")

        # Validate port syntax without connecting to the target.
        parsed.port

    except ValueError:
        return {
            "success": False,
            "error": "Invalid URL. Please enter a valid HTTP or HTTPS address."
        }

    score = 0
    findings = []

    def add_finding(points, title, description):
        nonlocal score
        score += points
        findings.append({
            "title": title,
            "description": description,
            "points": points
        })

    # Check for IP-based hostnames.
    try:
        ipaddress.ip_address(hostname)
        add_finding(
            25,
            "IP address used as domain",
            "The URL uses an IP address instead of a regular domain name."
        )
    except ValueError:
        pass

    # Check for punycode.
    if "xn--" in hostname.lower():
        add_finding(
            25,
            "Punycode detected",
            "The domain contains encoded characters that can be used to imitate legitimate websites."
        )

    # Check for excessive subdomains.
    if len(hostname.split(".")) >= 5:
        add_finding(
            15,
            "Excessive subdomains",
            "The domain contains an unusually large number of subdomains."
        )

    # Check for misleading @ symbol.
    if "@" in raw_url:
        add_finding(
            25,
            "Misleading URL structure",
            "The URL contains an @ symbol, which can hide the actual destination."
        )

    # Check for URL shorteners.
    shorteners = {
        "bit.ly", "tinyurl.com", "t.co",
        "is.gd", "cutt.ly", "shorturl.at"
    }

    if hostname.lower() in shorteners:
        add_finding(
            20,
            "URL shortener detected",
            "Shortened URLs hide their final destination."
        )

    # Check for suspicious words.
    suspicious_words = [
        "login", "verify", "password", "account",
        "banking", "wallet", "confirm", "secure",
        "update", "free", "gift", "prize"
    ]

    matched_words = [
        word for word in suspicious_words
        if word in (hostname + parsed.path + parsed.query).lower()
    ]

    if matched_words:
        add_finding(
            10,
            "Suspicious keywords",
            "Potentially deceptive keywords detected: "
            + ", ".join(matched_words[:5])
        )

    # Check URL length.
    if len(raw_url) > 100:
        add_finding(
            10,
            "Unusually long URL",
            "Long URLs can make suspicious destinations harder to recognize."
        )

    # Check HTTP connection.
    if parsed.scheme == "http":
        add_finding(
            10,
            "Unencrypted connection",
            "This URL uses HTTP instead of HTTPS."
        )

    # Check for unusual top-level domains.
    risky_tlds = {
        ".top", ".xyz", ".click", ".work",
        ".zip", ".mov", ".gq", ".tk"
    }

    if any(hostname.lower().endswith(tld) for tld in risky_tlds):
        add_finding(
            15,
            "Unusual top-level domain",
            "This domain extension is sometimes associated with suspicious websites. It is not proof of malicious activity."
        )

    score = min(score, 100)

    if score >= 60:
        risk = "HIGH RISK"
        recommendation = "Avoid visiting this URL or entering personal information."
    elif score >= 30:
        risk = "SUSPICIOUS"
        recommendation = "Proceed with caution. Verify the website independently."
    else:
        risk = "LOW RISK"
        recommendation = "No major suspicious patterns were detected. This does not guarantee safety."

    return {
        "success": True,
        "url": raw_url,
        "hostname": hostname,
        "risk": risk,
        "score": score,
        "findings": findings,
        "recommendation": recommendation,
        "analysis_type": "Rule-based heuristic analysis",
        "disclaimer": "This scan analyzes URL patterns only. It does not verify website reputation or guarantee that a website is safe."
    }

@app.post("/api/scan/message")
def scan_message(request: MessageScanRequest):
    message = request.message.strip()

    if not message or len(message) > 10000:
        return {
            "success": False,
            "error": "Please enter a message (maximum 10,000 characters)."
        }

    score = 0
    findings = []
    message_lower = message.lower()

    def add_finding(points, title, description):
        nonlocal score
        score += points
        findings.append({
            "title": title,
            "description": description,
            "points": points
        })

    # 1. Urgent or threatening language
    urgency_patterns = [
        r"\bact now\b",
        r"\bimmediately\b",
        r"\bwithin \d+ hours?\b",
        r"\baccount (?:will be|has been) (?:blocked|suspended|closed)\b",
        r"\blast warning\b",
        r"\burgent action required\b"
    ]

    if any(re.search(pattern, message_lower) for pattern in urgency_patterns):
        add_finding(
            15,
            "Urgent or threatening language",
            "The message uses urgency or threats to pressure the recipient into acting quickly."
        )

    # 2. Sensitive information requests
    sensitive_patterns = [
    r"\b(?:share|sharing|send|sending|provide|providing|enter|entering|confirm|confirming|verify|verifying|reveal|revealing|give|giving)\b.{0,50}\b(?:your\s+)?(?:otp|one.time password|password|pin|cvv|security code)\b",

    r"\b(?:otp|one.time password|password|pin|cvv|security code)\b.{0,50}\b(?:share|sharing|send|sending|provide|providing|enter|entering|confirm|confirming|verify|verifying|reveal|revealing|give|giving)\b"
]

    if any(re.search(pattern, message_lower) for pattern in sensitive_patterns):
        add_finding(
            30,
            "Sensitive information request",
            "The message appears to request credentials, OTPs, PINs or other confidential information."
        )

    # 3. Prize and giveaway scams
    prize_patterns = [
        r"\byou have won\b",
        r"\byou are a winner\b",
        r"\bclaim your prize\b",
        r"\bfree gift\b",
        r"\blottery winner\b",
        r"\bcongratulations.{0,40}\b(?:prize|reward|gift|won)\b"
    ]

    if any(re.search(pattern, message_lower) for pattern in prize_patterns):
        add_finding(
            20,
            "Suspicious prize or reward claim",
            "Unexpected prizes and rewards are commonly used to attract victims into scams."
        )

    # 4. Payment requests
    payment_patterns = [
        r"\b(?:send|transfer|pay)\b.{0,35}\b(?:money|cash|payment|fee|deposit)\b",
        r"\b(?:processing|registration|delivery)\s+fee\b",
        r"\bpay\s+(?:now|immediately|first)\b"
    ]

    if any(re.search(pattern, message_lower) for pattern in payment_patterns):
        add_finding(
            20,
            "Potentially suspicious payment request",
            "The message asks for money or a payment. Verify the request independently."
        )

    # 5. Suspicious links
    urls = re.findall(r"https?://[^\s<>\"']+|www\.[^\s<>\"']+", message_lower)

    if urls:
        add_finding(
            15,
            "Link included in message",
            "The message contains a web link. Its destination should be checked before visiting."
        )

        shorteners = {
            "bit.ly", "tinyurl.com", "t.co",
            "is.gd", "cutt.ly", "shorturl.at"
        }

        if any(
            any(shortener in url for shortener in shorteners)
            for url in urls
        ):
            add_finding(
                15,
                "Shortened link detected",
                "A shortened link hides its final destination and deserves additional scrutiny."
            )

    # 6. Impersonation indicators
    impersonation_patterns = [
        r"\b(?:bank|paypal|government|police|tax department)\b.{0,40}\b(?:verify|confirm|suspend|update)\b",
        r"\b(?:verify|confirm|update|suspend)\b.{0,40}\b(?:bank|paypal|government|police|tax department)\b"
    ]

    if any(re.search(pattern, message_lower) for pattern in impersonation_patterns):
        add_finding(
            20,
            "Possible organization impersonation",
            "The message combines an organization reference with an account or verification demand."
        )

    # 7. Common manipulation tactics
    manipulation_patterns = [
        r"\bdo not tell anyone\b",
        r"\bkeep this confidential\b",
        r"\bact before it is too late\b",
        r"\bdo not ignore\b",
        r"\bimmediate response required\b"
    ]

    if any(re.search(pattern, message_lower) for pattern in manipulation_patterns):
        add_finding(
            15,
            "Social engineering language",
            "The message uses pressure, secrecy or manipulation to influence the recipient."
        )

    score = min(score, 100)

    if score >= 60:
        risk = "HIGH RISK"
        recommendation = "Do not follow the message's instructions, open its links or share personal information. Verify the sender independently."
    elif score >= 30:
        risk = "SUSPICIOUS"
        recommendation = "Be cautious. Independently verify the sender and any requests before taking action."
    else:
        risk = "LOW RISK"
        recommendation = "No major suspicious patterns were detected. This does not guarantee the message is legitimate."

    return {
        "success": True,
        "risk": risk,
        "score": score,
        "findings": findings,
        "recommendation": recommendation,
        "analysis_type": "Rule-based message analysis",
        "disclaimer": "This scanner identifies suspicious language patterns. It does not verify sender identity or guarantee that a message is safe."
    }



@app.post("/api/assistant/chat")
def assistant_chat(request: AssistantRequest):
    message = request.message.strip()

    if not message or len(message) > 5000:
        return {
            "success": False,
            "error": "Please enter a message (maximum 5000 characters)."
        }

    try:
        contents = []

        # Include recent conversation history.
        for item in request.history[-10:]:
            if item.role not in ("user", "assistant"):
                continue

            contents.append({
                "role": item.role,
                "parts": [{"text": item.content[:5000]}]
            })

        # Add the latest user message.
        contents.append({
            "role": "user",
            "parts": [{"text": message}]
        })

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=contents,
            config={
                "system_instruction": """
                You are SENTINEL AI, an intelligent cybersecurity assistant.

                - Answer cybersecurity questions accurately.
                - Explain phishing, malware, scams and online threats.
                - Give practical security recommendations.
                - Support English and Roman Urdu.
                - Be concise, friendly and professional.
                - Remember the conversation context and understand follow-up questions.
                - Never claim to have scanned or verified something unless the backend actually performed that analysis.
                - Never provide instructions for harmful cyberattacks.
                """,
                "max_output_tokens": 1024,
                "http_options": {
                    "timeout": 30000
                }
            }
        )

        return {
            "success": True,
            "reply": response.text,
            "model": "gemini-3.5-flash-lite"
        }

    except Exception as e:
        print("GEMINI ERROR:", type(e).__name__, str(e))

        return {
            "success": False,
            "error": "AI service unavailable. Check the backend terminal."
        }
