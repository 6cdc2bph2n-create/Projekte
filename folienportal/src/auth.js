// Microsoft sign-in with MSAL (popup, auth code + PKCE). Needs http(s), not file://.
import { createStandardPublicClientApplication, InteractionRequiredAuthError } from '@azure/msal-browser';
import { broadcastResponseToMainFrame } from '@azure/msal-browser/redirect-bridge';

/** True when this page load is the login popup returning from Microsoft; it hands the result back and stops. */
export async function handlePopupReturn() {
  const url = location.hash + location.search;
  if (!/[#?&](code|error)=/.test(url) || !/state=/.test(url)) return false;
  try { await broadcastResponseToMainFrame(); } catch (e) { console.error(e); }
  return true;
}

export class Auth {
  constructor(cfg) {
    this.cfg = cfg;
    this.spHost = new URL(cfg.siteUrl).host;
    this.app = null;
    this.account = null;
  }

  async init() {
    this.app = await createStandardPublicClientApplication({
      auth: {
        clientId: this.cfg.clientId,
        authority: `https://login.microsoftonline.com/${this.cfg.tenantId}`,
        redirectUri: location.origin + location.pathname,
      },
      cache: { cacheLocation: 'localStorage' },
    });
    this.account = this.app.getAllAccounts()[0] || null;
    if (this.account) this.app.setActiveAccount(this.account);
    return this.account;
  }

  async login() {
    const res = await this.app.loginPopup({ scopes: this.graphScopes(false), prompt: 'select_account' });
    this.account = res.account;
    this.app.setActiveAccount(res.account);
    return res.account;
  }

  async logout() {
    await this.app.logoutPopup({ account: this.account });
    this.account = null;
  }

  graphScopes(admin) {
    return admin
      ? ['User.Read', 'Sites.ReadWrite.All']
      : ['User.Read', 'Sites.Read.All'];
  }

  async token(scopes) {
    const req = { scopes, account: this.account };
    try {
      return (await this.app.acquireTokenSilent(req)).accessToken;
    } catch (e) {
      if (!(e instanceof InteractionRequiredAuthError)) throw e;
      return (await this.app.acquireTokenPopup(req)).accessToken;
    }
  }

  graph(kind = 'read') {
    const scopes = {
      read: this.graphScopes(false),
      write: this.graphScopes(true),
      mail: ['Mail.Send'],
      teams: ['ChannelMessage.Send'],
    }[kind];
    return this.token(scopes);
  }

  sharepoint() {
    return this.token([`https://${this.spHost}/AllSites.Read`]);
  }
}
