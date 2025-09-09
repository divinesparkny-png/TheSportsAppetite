
// The Odds API proxy for FanDuel & DraftKings using native fetch (Node 18+)

const SPORT_KEYS = {
  nfl:  "americanfootball_nfl",
  nba:  "basketball_nba",
  wnba: "basketball_wnba",
  mlb:  "baseball_mlb"
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Allow-Methods": "GET, OPTIONS"
      },
      body: ""
    };
  }

  const apiKey = process.env.ODDS_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Missing ODDS_API_KEY environment variable" })
    };
  }

  const league = (event.queryStringParameters?.league || "nfl").toLowerCase();
  const sport = SPORT_KEYS[league] || league;
  const markets = event.queryStringParameters?.markets || "h2h,spreads,totals";
  const bookmakers = event.queryStringParameters?.bookmakers || "draftkings,fanduel";
  const regions = event.queryStringParameters?.regions || "us";
  const oddsFormat = event.queryStringParameters?.oddsFormat || "american";

  const url = new URL(`https://api.the-odds-api.com/v4/sports/${sport}/odds`);
  url.searchParams.set("apiKey", apiKey);
  url.searchParams.set("regions", regions);
  url.searchParams.set("markets", markets);
  url.searchParams.set("oddsFormat", oddsFormat);
  url.searchParams.set("bookmakers", bookmakers);

  try {
    const res = await fetch(url.toString(), { headers: { "User-Agent": "NetlifyFunction/odds" } });
    const text = await res.text();
    return {
      statusCode: res.status,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
        "x-requests-remaining": res.headers.get("x-requests-remaining") || "",
        "x-requests-used": res.headers.get("x-requests-used") || "",
        "x-requests-last": res.headers.get("x-requests-last") || ""
      },
      body: text
    };
  } catch (err) {
    return {
      statusCode: 502,
      headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" },
      body: JSON.stringify({ error: "Upstream fetch failed", details: String(err) })
    };
  }
};
