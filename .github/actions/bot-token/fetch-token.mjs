import { appendFileSync } from 'node:fs';

const FLAGTURE_API_URL = 'https://flagture.echolinkstudios.com/api';
const FLAGTURE_OIDC_AUDIENCE = 'flagture-config';

const required = (name) => {
	const value = process.env[name];
	if (!value) throw new Error(`${name} is required. Does the workflow have the permission "id-token: write"?`);
	return value;
};

const oidcRequestUrl = required('ACTIONS_ID_TOKEN_REQUEST_URL');
const oidcRequestToken = required('ACTIONS_ID_TOKEN_REQUEST_TOKEN');

const oidcResponse = await fetch(`${oidcRequestUrl}&audience=${encodeURIComponent(FLAGTURE_OIDC_AUDIENCE)}`, {
	headers: { Authorization: `Bearer ${oidcRequestToken}` },
});
if (!oidcResponse.ok) throw new Error(`Failed to request a GitHub OIDC token (HTTP ${oidcResponse.status}).`);
const { value: oidcToken } = await oidcResponse.json();
console.log(`::add-mask::${oidcToken}`);

const tokenResponse = await fetch(`${FLAGTURE_API_URL}/bot/token`, {
	method: 'POST',
	headers: { Authorization: `Bearer ${oidcToken}`, Accept: 'application/json' },
});
const body = await tokenResponse.json().catch(() => ({}));
if (!tokenResponse.ok || !body.token) {
	throw new Error(`Flagture returned HTTP ${tokenResponse.status} for the bot token: ${body.message ?? 'no details'}`);
}
console.log(`::add-mask::${body.token}`);

appendFileSync(process.env.GITHUB_STATE, `token=${body.token}\n`);
appendFileSync(process.env.GITHUB_OUTPUT, `token=${body.token}\n`);

console.log(`Received a bot token that is valid until ${body.expiresAt}.`);
