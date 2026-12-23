const token = process.env.STATE_token;

if (token) {
	const response = await fetch('https://api.github.com/installation/token', {
		method: 'DELETE',
		headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
	}).catch(() => undefined);
	// The token expires on its own after an hour, so a failed revocation must not fail the job.
	console.log(response?.ok ? 'Revoked the bot token.' : '::warning::The bot token could not be revoked.');
}
