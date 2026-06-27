\# GitHub Profile Fetcher



A Node.js CLI app that fetches and displays GitHub user profiles.



\## Command

node github.js <username>



\## Output

Clean terminal display showing:

\- Profile: name, bio, location, company

\- Stats: followers, following, public repos

\- Top repositories: name, stars, language, last updated



\## API

GitHub public API - no key required

https://api.github.com/users/<username>

https://api.github.com/users/<username>/repos



\## Error Handling

\- No username provided → clear usage message

\- Invalid username → "User not found"

\- Network error → "Network error, please try again"

\- Rate limit hit → "API rate limit exceeded, try again later"

