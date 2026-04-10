from duckduckgo_search import DDGS
from .gemini_client import generate_json


def recommend_policies(age: int, city: str, conditions: str = None) -> list:
    """
    Finds and ranks health insurance policies based on user profile.
    Uses shared gemini_client for retry + model fallback.
    """
    search_query = f"Best health insurance plans India 2024 for {age} year old in {city}"
    if conditions:
        search_query += f" with {conditions}"

    raw_search_results = []
    with DDGS() as ddgs:
        results = ddgs.text(search_query, max_results=8)
        for r in results:
            raw_search_results.append(
                f"Title: {r['title']}\nSnippet: {r['body']}\nSource: {r['href']}"
            )

    search_text = "\n\n".join(raw_search_results)

    prompt = f"""
    Based on these search results about health insurance in India:
    {search_text}

    Curate the top 4 highly recommended insurance policies for a {age}-year-old in {city}.
    For each, provide:
    - name: The plan name.
    - carrier: The company.
    - key_benefit: One standout feature.
    - reason: Why it suits this user ({age} yo, {city}, {conditions or 'No special conditions'}).
    - price_estimate: A rough qualitative range (e.g., 'Economy', 'Premium', 'Standard').
    - url: The official source link or policy page for this plan from the search results.

    Output as a JSON list of objects (array at the top level, not wrapped in a key).
    """

    try:
        result = generate_json(prompt)
        if isinstance(result, list):
            return result
        # Gemini sometimes wraps in a dict key
        for v in result.values():
            if isinstance(v, list):
                return v
        return [result]
    except Exception:
        return [
            {
                "name": "Market Leader Plan",
                "carrier": "HDFC Ergo / Niva Bupa / Star Health",
                "key_benefit": "High stability and network coverage",
                "reason": f"Recommended for {age}-year-old in {city} based on market trends.",
                "price_estimate": "Standard",
            }
        ]
