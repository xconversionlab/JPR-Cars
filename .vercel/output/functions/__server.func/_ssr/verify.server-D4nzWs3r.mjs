import { o as getRequest } from "./ssr.mjs";
import { t as auth } from "./server-BsaHxPKI.mjs";
// node_modules/.nitro/vite/services/ssr/assets/verify.server-D4nzWs3r.js
/**
* Thrown by `requireUserId` when the caller has no valid session. Carries
* `status: 401`; the message is a stable contract.
*/
var UnauthorizedError = class extends Error {
	status = 401;
	constructor() {
		super("Unauthorized");
		this.name = "UnauthorizedError";
	}
};
/**
* Resolve the signed-in user from the current request, or `null` when signed out.
*/
async function getSessionUser() {
	const request = getRequest();
	if (!request) return null;
	const session = await auth.api.getSession({ headers: request.headers });
	if (!session?.user) return null;
	return {
		id: session.user.id,
		email: session.user.email ?? null
	};
}
/**
* Resolve the current authenticated user id for a server function, or throw
* `UnauthorizedError` when signed out.
*/
async function requireUserId() {
	const user = await getSessionUser();
	if (!user) throw new UnauthorizedError();
	return user.id;
}
export { requireUserId };
