import { handler, HttpError } from '../server/core.js'

// Fetched from Google on every request and never stored: Google's terms do not allow caching reviews.
export default handler({
  async GET() {
    const key = process.env.GOOGLE_PLACES_API_KEY
    const place = process.env.GOOGLE_PLACE_ID
    if (!key || !place) throw new HttpError(503, 'Live Google reviews are not set up. Add GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID, then redeploy.')

    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(place)}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' },
      signal: AbortSignal.timeout(8000),
    }).catch(() => null)
    if (!res?.ok) {
      console.error('Google Places', res?.status, res && (await res.text()))
      throw new HttpError(502, `Google did not return reviews${res ? ` (error ${res.status})` : ''}. Check the API key, the Place ID, billing, and that "Places API (New)" is enabled.`)
    }
    const data = await res.json()
    return {
      rating: data.rating,
      count: data.userRatingCount,
      url: data.googleMapsUri,
      reviews: (data.reviews || []).map((r) => ({
        name: r.authorAttribution?.displayName || 'Google user',
        profile: r.authorAttribution?.uri,
        avatar: r.authorAttribution?.photoUri,
        rating: r.rating,
        text: r.text?.text || r.originalText?.text || '',
        date: r.relativePublishTimeDescription,
        url: r.googleMapsUri,
      })),
    }
  },
})
