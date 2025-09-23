// src/data/tld-servers.ts
// Auto-generated TLD to WHOIS server mappings
// Last updated: 2025-09-16T20:59:42.809Z
// Total TLDs: 1475

import { WhoisServerConfig } from '../types/whois.js';

/**
 * Comprehensive mapping of TLDs to their WHOIS servers
 * 
 * This database is automatically generated from multiple sources:
 * - IANA official data (highest priority for accuracy)  
 * - Community contributions (for coverage)
 * - Manual overrides (for corrections)
 * 
 * @generated This file is auto-generated. Do not edit manually.
 */
export const TLD_SERVERS: Readonly<Record<string, Readonly<WhoisServerConfig>>> = {
  "ai": {
    "whois_server": "whois.nic.ai",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "manual-overrides",
    "notes": "Anguilla ccTLD, sometimes not in IANA responses"
  },
  "io": {
    "whois_server": "whois.nic.io",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "manual-overrides",
    "notes": "British Indian Ocean Territory, popular for tech domains"
  },
  "ly": {
    "whois_server": "whois.nic.ly",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "manual-overrides",
    "notes": "Libya ccTLD, sometimes has connection issues"
  },
  "abbvie": {
    "whois_server": "whois.nic.abbvie",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "AbbVie Inc. brand TLD - closed brand registry"
  },
  "aetna": {
    "whois_server": "whois.nic.aetna",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Aetna brand TLD - healthcare/pharma corporate registry"
  },
  "amazon": {
    "whois_server": "whois.nic.amazon",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Amazon brand TLD - corporate registry"
  },
  "amex": {
    "whois_server": "whois.nic.amex",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "American Express brand TLD - financial services"
  },
  "android": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "app": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "al": {
    "whois_server": "whois.ripe.net",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Albania ccTLD - uses RIPE"
  },
  "axa": {
    "whois_server": "whois.nic.axa",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "AXA brand TLD - insurance/financial services"
  },
  "az": {
    "whois_server": "whois.ripe.net",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Azerbaijan ccTLD - uses RIPE"
  },
  "ba": {
    "whois_server": "whois.ripe.net",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Bosnia and Herzegovina ccTLD - uses RIPE"
  },
  "bb": {
    "whois_server": "whois.nic.bb",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Barbados ccTLD"
  },
  "bd": {
    "whois_server": "whois.nic.bd",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Bangladesh ccTLD"
  },
  "bet": {
    "whois_server": "whois.nic.bet",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Generic TLD operated by registry for .bet"
  },
  "bio": {
    "whois_server": "whois.nic.bio",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Generic TLD operated by registry for .bio"
  },
  "black": {
    "whois_server": "whois.afilias.net",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Registry-specific whois server for .black"
  },
  "blue": {
    "whois_server": "whois.afilias.net",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Registry-specific whois server for .blue"
  },
  "booking": {
    "whois_server": "whois.nic.booking",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Brand TLD - corporate registry for .booking"
  },
  "bs": {
    "whois_server": "whois.nic.bs",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Bahamas ccTLD"
  },
  "bt": {
    "whois_server": "whois.nic.bt",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Bhutan ccTLD"
  },
  "cd": {
    "whois_server": "whois.nic.cd",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Democratic Republic of Congo"
  },
  "cg": {
    "whois_server": "whois.nic.cg",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Republic of Congo"
  },
  "chase": {
    "whois_server": "whois.nic.chase",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Chase bank brand TLD - financial services"
  },
  "chrome": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "citi": {
    "whois_server": "whois.nic.citi",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Citibank brand TLD - financial services"
  },
  "ck": {
    "whois_server": "whois.nic.ck",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Cook Islands ccTLD"
  },
  "cw": {
    "whois_server": "whois.nic.cw",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Curaçao ccTLD"
  },
  "cy": {
    "whois_server": "whois.nic.cy",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Cyprus ccTLD"
  },
  "cymru": {
    "whois_server": "whois.nic.cymru",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Welsh TLD operated by Nominet UK for Welsh language content"
  },
  "dell": {
    "whois_server": "whois.nic.dell",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Dell brand TLD - corporate registry"
  },
  "dev": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "dj": {
    "whois_server": "whois.nic.dj",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Djibouti ccTLD"
  },
  "docs": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "drive": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "eg": {
    "whois_server": "whois.ripe.net",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Egypt ccTLD - uses RIPE database"
  },
  "er": {
    "whois_server": "whois.nic.er",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Eritrea ccTLD"
  },
  "et": {
    "whois_server": "whois.nic.et",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Ethiopia ccTLD"
  },
  "fk": {
    "whois_server": "whois.nic.fk",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Falkland Islands ccTLD"
  },
  "ford": {
    "whois_server": "whois.nic.ford",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Ford Motor Company brand TLD - corporate registry"
  },
  "gap": {
    "whois_server": "whois.nic.gap",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Brand TLD - corporate registry for .gap"
  },
  "gb": {
    "whois_server": "whois.nic.uk",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "United Kingdom alternative ccTLD - uses .uk infrastructure"
  },
  "gle": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "gmail": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "goog": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "google": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "gr": {
    "whois_server": "whois.nic.gr",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Greece ccTLD"
  },
  "green": {
    "whois_server": "whois.afilias.net",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Registry-specific whois server for .green"
  },
  "gu": {
    "whois_server": "whois.nic.gu",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Guam ccTLD"
  },
  "hangout": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "hotmail": {
    "whois_server": "whois.nic.hotmail",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Microsoft Corporation brand TLD - closed registry"
  },
  "how": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "hsbc": {
    "whois_server": "whois.nic.hsbc",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "HSBC bank brand TLD - financial services"
  },
  "info": {
    "whois_server": "whois.afilias.net",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Registry-specific whois server for .info"
  },
  "jobs": {
    "whois_server": "whois.nic.jobs",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Registry-specific whois server for .jobs"
  },
  "jo": {
    "whois_server": "whois.nic.jo",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Jordan ccTLD"
  },
  "jpmorgan": {
    "whois_server": "whois.nic.jpmorgan",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "JPMorgan Chase brand TLD - financial services"
  },
  "kh": {
    "whois_server": "whois.nic.kh",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Cambodia ccTLD"
  },
  "km": {
    "whois_server": "whois.nic.km",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Comoros ccTLD"
  },
  "kp": {
    "whois_server": "whois.nic.kp",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "North Korea ccTLD"
  },
  "kw": {
    "whois_server": "whois.nic.kw",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Kuwait ccTLD"
  },
  "lk": {
    "whois_server": "whois.nic.lk",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Sri Lanka ccTLD"
  },
  "lotto": {
    "whois_server": "whois.nic.lotto",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Generic TLD operated by registry for .lotto"
  },
  "lr": {
    "whois_server": "whois.nic.lr",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Liberia ccTLD"
  },
  "map": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "marshalls": {
    "whois_server": "whois.nic.marshalls",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Brand TLD - corporate registry for .marshalls"
  },
  "mc": {
    "whois_server": "whois.ripe.net",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Monaco ccTLD - uses RIPE"
  },
  "meet": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "mh": {
    "whois_server": "whois.nic.mh",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Marshall Islands ccTLD"
  },
  "microsoft": {
    "whois_server": "whois.nic.microsoft",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Microsoft Corporation brand TLD - closed registry"
  },
  "mobi": {
    "whois_server": "whois.afilias.net",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Registry-specific whois server for .mobi"
  },
  "mp": {
    "whois_server": "whois.nic.mp",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Northern Mariana Islands ccTLD"
  },
  "mt": {
    "whois_server": "whois.nic.mt",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Malta ccTLD"
  },
  "mv": {
    "whois_server": "whois.nic.mv",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Maldives ccTLD"
  },
  "na": {
    "whois_server": "whois.nic.na",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Namibia ccTLD"
  },
  "ne": {
    "whois_server": "whois.nic.ne",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Niger ccTLD"
  },
  "netflix": {
    "whois_server": "whois.nic.netflix",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Netflix brand TLD - corporate registry"
  },
  "new": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "ni": {
    "whois_server": "whois.nic.ni",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Nicaragua ccTLD"
  },
  "nike": {
    "whois_server": "whois.nic.nike",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Nike brand TLD - corporate registry"
  },
  "np": {
    "whois_server": "whois.nic.np",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Nepal ccTLD"
  },
  "nr": {
    "whois_server": "whois.nic.nr",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Nauru ccTLD"
  },
  "office": {
    "whois_server": "whois.nic.office",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Microsoft Corporation brand TLD - closed registry"
  },
  "pa": {
    "whois_server": "whois.nic.pa",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Panama ccTLD"
  },
  "page": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "pfizer": {
    "whois_server": "whois.nic.pfizer",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Pfizer brand TLD - healthcare/pharma corporate registry"
  },
  "ph": {
    "whois_server": "whois.nic.ph",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Philippines ccTLD"
  },
  "pink": {
    "whois_server": "whois.afilias.net",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Registry-specific whois server for .pink"
  },
  "play": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "pn": {
    "whois_server": "whois.nic.pn",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Pitcairn Islands ccTLD"
  },
  "poker": {
    "whois_server": "whois.nic.poker",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Generic TLD operated by registry for .poker"
  },
  "pro": {
    "whois_server": "whois.afilias.net",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Registry-specific whois server for .pro"
  },
  "ps": {
    "whois_server": "whois.nic.ps",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Palestine ccTLD"
  },
  "py": {
    "whois_server": "whois.nic.py",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Paraguay ccTLD"
  },
  "red": {
    "whois_server": "whois.afilias.net",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Registry-specific whois server for .red"
  },
  "ski": {
    "whois_server": "whois.nic.ski",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Generic TLD operated by registry for .ski"
  },
  "sl": {
    "whois_server": "whois.nic.sl",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Sierra Leone ccTLD"
  },
  "sv": {
    "whois_server": "whois.nic.sv",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "El Salvador ccTLD"
  },
  "sz": {
    "whois_server": "whois.nic.sz",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Eswatini (Swaziland) ccTLD"
  },
  "target": {
    "whois_server": "whois.nic.target",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Target Corporation brand TLD - corporate registry"
  },
  "tj": {
    "whois_server": "whois.nic.tj",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Tajikistan ccTLD"
  },
  "tjmaxx": {
    "whois_server": "whois.nic.tjmaxx",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Brand TLD - corporate registry for .tjmaxx"
  },
  "tjx": {
    "whois_server": "whois.nic.tjx",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Brand TLD - corporate registry for .tjx"
  },
  "tkmaxx": {
    "whois_server": "whois.nic.tkmaxx",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Brand TLD - corporate registry for .tkmaxx"
  },
  "tt": {
    "whois_server": "whois.nic.tt",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Trinidad and Tobago ccTLD"
  },
  "va": {
    "whois_server": "whois.ripe.net",
    "port": 43,
    "rate_limit": 2000,
    "timeout": 15000,
    "referrals_supported": false,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Vatican ccTLD - uses RIPE"
  },
  "wales": {
    "whois_server": "whois.nic.wales",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Welsh TLD operated by Nominet UK for English content about Wales"
  },
  "windows": {
    "whois_server": "whois.nic.windows",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Microsoft Corporation brand TLD - closed registry"
  },
  "xbox": {
    "whois_server": "whois.nic.xbox",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Microsoft Corporation brand TLD - closed registry"
  },
  "youtube": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "zip": {
    "whois_server": "whois.nic.google",
    "port": 43,
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "encoding": "utf-8",
    "source": "whoisx-manual-overrides",
    "notes": "Google/Charleston Road Registry TLD - uses unified whois.nic.google"
  },
  "abb": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.abb",
    "last_verified": "2025-09-16T19:51:59.588Z"
  },
  "aaa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.aaa",
    "last_verified": "2025-09-16T19:51:59.593Z"
  },
  "aarp": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.aarp",
    "last_verified": "2025-09-16T19:51:59.593Z"
  },
  "abbott": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.abbott",
    "last_verified": "2025-09-16T19:51:59.594Z"
  },
  "abudhabi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.abudhabi",
    "last_verified": "2025-09-16T19:52:01.823Z"
  },
  "abc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.abc",
    "last_verified": "2025-09-16T19:52:01.825Z"
  },
  "abogado": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.abogado",
    "last_verified": "2025-09-16T19:52:01.825Z"
  },
  "ac": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ac",
    "last_verified": "2025-09-16T19:52:01.826Z"
  },
  "accountant": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.accountant",
    "last_verified": "2025-09-16T19:52:04.156Z"
  },
  "academy": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.academy",
    "last_verified": "2025-09-16T19:52:04.157Z"
  },
  "accountants": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.accountants",
    "last_verified": "2025-09-16T19:52:04.158Z"
  },
  "accenture": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.accenture",
    "last_verified": "2025-09-16T19:52:04.159Z"
  },
  "aco": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.aco",
    "last_verified": "2025-09-16T19:52:04.159Z"
  },
  "actor": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.actor",
    "last_verified": "2025-09-16T19:52:06.366Z"
  },
  "ad": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ad",
    "last_verified": "2025-09-16T19:52:06.368Z"
  },
  "adult": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.adult",
    "last_verified": "2025-09-16T19:52:06.369Z"
  },
  "ae": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.aeda.net.ae",
    "last_verified": "2025-09-16T19:52:06.370Z"
  },
  "aero": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.aero",
    "last_verified": "2025-09-16T19:52:08.583Z"
  },
  "aeg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.aeg",
    "last_verified": "2025-09-16T19:52:08.585Z"
  },
  "af": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.af",
    "last_verified": "2025-09-16T19:52:08.595Z"
  },
  "afl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.afl",
    "last_verified": "2025-09-16T19:52:08.596Z"
  },
  "agency": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.agency",
    "last_verified": "2025-09-16T19:52:10.891Z"
  },
  "africa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.africa",
    "last_verified": "2025-09-16T19:52:10.891Z"
  },
  "ag": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ag",
    "last_verified": "2025-09-16T19:52:10.891Z"
  },
  "agakhan": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.agakhan",
    "last_verified": "2025-09-16T19:52:10.891Z"
  },
  "airforce": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.airforce",
    "last_verified": "2025-09-16T19:52:13.108Z"
  },
  "airbus": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.airbus",
    "last_verified": "2025-09-16T19:52:13.110Z"
  },
  "airtel": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.airtel",
    "last_verified": "2025-09-16T19:52:13.125Z"
  },
  "akdn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.akdn",
    "last_verified": "2025-09-16T19:52:13.126Z"
  },
  "alibaba": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.alibaba",
    "last_verified": "2025-09-16T19:52:15.441Z"
  },
  "allfinanz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.allfinanz",
    "last_verified": "2025-09-16T19:52:15.446Z"
  },
  "alipay": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.alipay",
    "last_verified": "2025-09-16T19:52:15.446Z"
  },
  "allstate": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.allstate",
    "last_verified": "2025-09-16T19:52:15.447Z"
  },
  "am": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.amnic.net",
    "last_verified": "2025-09-16T19:52:17.752Z"
  },
  "alstom": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.alstom",
    "last_verified": "2025-09-16T19:52:17.752Z"
  },
  "alsace": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.alsace",
    "last_verified": "2025-09-16T19:52:17.752Z"
  },
  "ally": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ally",
    "last_verified": "2025-09-16T19:52:17.753Z"
  },
  "amfam": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.amfam",
    "last_verified": "2025-09-16T19:52:19.969Z"
  },
  "americanfamily": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.americanfamily",
    "last_verified": "2025-09-16T19:52:20.070Z"
  },
  "amsterdam": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.amsterdam",
    "last_verified": "2025-09-16T19:52:22.282Z"
  },
  "anz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.anz",
    "last_verified": "2025-09-16T19:52:22.282Z"
  },
  "anquan": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.teleinfo.cn",
    "last_verified": "2025-09-16T19:52:22.284Z"
  },
  "aol": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.aol",
    "last_verified": "2025-09-16T19:52:24.580Z"
  },
  "apple": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.apple",
    "last_verified": "2025-09-16T19:52:24.581Z"
  },
  "apartments": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.apartments",
    "last_verified": "2025-09-16T19:52:24.582Z"
  },
  "ar": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ar",
    "last_verified": "2025-09-16T19:52:26.796Z"
  },
  "arab": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.arab",
    "last_verified": "2025-09-16T19:52:26.797Z"
  },
  "aquarelle": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.aquarelle",
    "last_verified": "2025-09-16T19:52:26.797Z"
  },
  "army": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.army",
    "last_verified": "2025-09-16T19:52:29.010Z"
  },
  "arte": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.arte",
    "last_verified": "2025-09-16T19:52:29.013Z"
  },
  "arpa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.iana.org",
    "last_verified": "2025-09-16T19:52:29.021Z"
  },
  "art": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.art",
    "last_verified": "2025-09-16T19:52:29.023Z"
  },
  "associates": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.associates",
    "last_verified": "2025-09-16T19:52:31.438Z"
  },
  "at": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.at",
    "last_verified": "2025-09-16T19:52:31.439Z"
  },
  "as": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.as",
    "last_verified": "2025-09-16T19:52:31.439Z"
  },
  "asda": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.asda",
    "last_verified": "2025-09-16T19:52:31.440Z"
  },
  "asia": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.asia",
    "last_verified": "2025-09-16T19:52:31.440Z"
  },
  "audi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.audi",
    "last_verified": "2025-09-16T19:52:33.645Z"
  },
  "au": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.auda.org.au",
    "last_verified": "2025-09-16T19:52:33.646Z"
  },
  "attorney": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.attorney",
    "last_verified": "2025-09-16T19:52:33.648Z"
  },
  "auction": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.auction",
    "last_verified": "2025-09-16T19:52:33.649Z"
  },
  "audio": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.audio",
    "last_verified": "2025-09-16T19:52:35.862Z"
  },
  "auspost": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.auspost",
    "last_verified": "2025-09-16T19:52:35.873Z"
  },
  "auto": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.auto",
    "last_verified": "2025-09-16T19:52:35.874Z"
  },
  "ax": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ax",
    "last_verified": "2025-09-16T19:52:38.180Z"
  },
  "autos": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.autos",
    "last_verified": "2025-09-16T19:52:38.180Z"
  },
  "aw": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.aw",
    "last_verified": "2025-09-16T19:52:38.181Z"
  },
  "baidu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gtld.knet.cn",
    "last_verified": "2025-09-16T19:52:40.407Z"
  },
  "baby": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.baby",
    "last_verified": "2025-09-16T19:52:40.408Z"
  },
  "band": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.band",
    "last_verified": "2025-09-16T19:52:42.620Z"
  },
  "bank": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bank",
    "last_verified": "2025-09-16T19:52:42.621Z"
  },
  "bar": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bar",
    "last_verified": "2025-09-16T19:52:42.630Z"
  },
  "barcelona": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.barcelona",
    "last_verified": "2025-09-16T19:52:42.635Z"
  },
  "barclaycard": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.barclaycard",
    "last_verified": "2025-09-16T19:52:44.917Z"
  },
  "barefoot": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.barefoot",
    "last_verified": "2025-09-16T19:52:44.918Z"
  },
  "baseball": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.baseball",
    "last_verified": "2025-09-16T19:52:44.919Z"
  },
  "bargains": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bargains",
    "last_verified": "2025-09-16T19:52:44.919Z"
  },
  "barclays": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.barclays",
    "last_verified": "2025-09-16T19:52:44.919Z"
  },
  "basketball": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.basketball",
    "last_verified": "2025-09-16T19:52:47.228Z"
  },
  "bauhaus": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bauhaus",
    "last_verified": "2025-09-16T19:52:47.239Z"
  },
  "bayern": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bayern",
    "last_verified": "2025-09-16T19:52:47.239Z"
  },
  "bbc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bbc",
    "last_verified": "2025-09-16T19:52:47.239Z"
  },
  "bbt": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bbt",
    "last_verified": "2025-09-16T19:52:49.452Z"
  },
  "bcg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bcg",
    "last_verified": "2025-09-16T19:52:49.457Z"
  },
  "bcn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bcn",
    "last_verified": "2025-09-16T19:52:49.469Z"
  },
  "beats": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.beats",
    "last_verified": "2025-09-16T19:52:51.736Z"
  },
  "berlin": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.berlin",
    "last_verified": "2025-09-16T19:52:51.737Z"
  },
  "beauty": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.beauty",
    "last_verified": "2025-09-16T19:52:51.738Z"
  },
  "be": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dns.be",
    "last_verified": "2025-09-16T19:52:51.738Z"
  },
  "beer": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.beer",
    "last_verified": "2025-09-16T19:52:51.738Z"
  },
  "best": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.best",
    "last_verified": "2025-09-16T19:52:53.950Z"
  },
  "bestbuy": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bestbuy",
    "last_verified": "2025-09-16T19:52:53.952Z"
  },
  "bf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registre.bf",
    "last_verified": "2025-09-16T19:52:53.953Z"
  },
  "bg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.register.bg",
    "last_verified": "2025-09-16T19:52:53.955Z"
  },
  "bh": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bh",
    "last_verified": "2025-09-16T19:52:56.161Z"
  },
  "bible": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bible",
    "last_verified": "2025-09-16T19:52:56.169Z"
  },
  "bid": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bid",
    "last_verified": "2025-09-16T19:52:56.170Z"
  },
  "bi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois1.nic.bi",
    "last_verified": "2025-09-16T19:52:56.171Z"
  },
  "bingo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bingo",
    "last_verified": "2025-09-16T19:52:58.476Z"
  },
  "bike": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bike",
    "last_verified": "2025-09-16T19:52:58.478Z"
  },
  "biz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.biz",
    "last_verified": "2025-09-16T19:52:58.478Z"
  },
  "bj": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bj",
    "last_verified": "2025-09-16T19:53:00.698Z"
  },
  "blackfriday": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.blackfriday",
    "last_verified": "2025-09-16T19:53:00.698Z"
  },
  "blockbuster": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.blockbuster",
    "last_verified": "2025-09-16T19:53:00.699Z"
  },
  "blog": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.blog",
    "last_verified": "2025-09-16T19:53:00.702Z"
  },
  "bm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bm",
    "last_verified": "2025-09-16T19:53:03.029Z"
  },
  "bloomberg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bloomberg",
    "last_verified": "2025-09-16T19:53:03.030Z"
  },
  "bms": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bms",
    "last_verified": "2025-09-16T19:53:03.031Z"
  },
  "bmw": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bmw",
    "last_verified": "2025-09-16T19:53:03.031Z"
  },
  "bo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bo",
    "last_verified": "2025-09-16T19:53:05.323Z"
  },
  "boehringer": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.boehringer",
    "last_verified": "2025-09-16T19:53:05.323Z"
  },
  "bn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.bnnic.bn",
    "last_verified": "2025-09-16T19:53:05.323Z"
  },
  "bnpparibas": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bnpparibas",
    "last_verified": "2025-09-16T19:53:05.324Z"
  },
  "boats": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.boats",
    "last_verified": "2025-09-16T19:53:05.325Z"
  },
  "bofa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bofa",
    "last_verified": "2025-09-16T19:53:07.547Z"
  },
  "bond": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bond",
    "last_verified": "2025-09-16T19:53:07.549Z"
  },
  "bosch": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bosch",
    "last_verified": "2025-09-16T19:53:09.818Z"
  },
  "bostik": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bostik",
    "last_verified": "2025-09-16T19:53:09.905Z"
  },
  "boston": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.boston",
    "last_verified": "2025-09-16T19:53:10.204Z"
  },
  "bridgestone": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bridgestone",
    "last_verified": "2025-09-16T19:53:12.527Z"
  },
  "br": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registro.br",
    "last_verified": "2025-09-16T19:53:12.528Z"
  },
  "boutique": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.boutique",
    "last_verified": "2025-09-16T19:53:12.528Z"
  },
  "box": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.box",
    "last_verified": "2025-09-16T19:53:12.531Z"
  },
  "bradesco": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bradesco",
    "last_verified": "2025-09-16T19:53:12.531Z"
  },
  "broker": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.broker",
    "last_verified": "2025-09-16T19:53:14.741Z"
  },
  "brother": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.brother",
    "last_verified": "2025-09-16T19:53:14.758Z"
  },
  "build": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.build",
    "last_verified": "2025-09-16T19:53:17.041Z"
  },
  "business": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.business",
    "last_verified": "2025-09-16T19:53:17.044Z"
  },
  "builders": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.builders",
    "last_verified": "2025-09-16T19:53:17.045Z"
  },
  "by": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.cctld.by",
    "last_verified": "2025-09-16T19:53:19.474Z"
  },
  "bw": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.net.bw",
    "last_verified": "2025-09-16T19:53:19.475Z"
  },
  "buzz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.buzz",
    "last_verified": "2025-09-16T19:53:19.475Z"
  },
  "ca": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.cira.ca",
    "last_verified": "2025-09-16T19:53:21.683Z"
  },
  "bzh": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.bzh",
    "last_verified": "2025-09-16T19:53:21.685Z"
  },
  "cafe": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cafe",
    "last_verified": "2025-09-16T19:53:21.686Z"
  },
  "cab": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cab",
    "last_verified": "2025-09-16T19:53:21.690Z"
  },
  "camera": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.camera",
    "last_verified": "2025-09-16T19:53:23.952Z"
  },
  "camp": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.camp",
    "last_verified": "2025-09-16T19:53:23.953Z"
  },
  "cam": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cam",
    "last_verified": "2025-09-16T19:53:23.957Z"
  },
  "capetown": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.capetown",
    "last_verified": "2025-09-16T19:53:26.262Z"
  },
  "canon": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.canon",
    "last_verified": "2025-09-16T19:53:26.263Z"
  },
  "capital": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.capital",
    "last_verified": "2025-09-16T19:53:26.264Z"
  },
  "car": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.car",
    "last_verified": "2025-09-16T19:53:26.264Z"
  },
  "capitalone": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.capitalone",
    "last_verified": "2025-09-16T19:53:26.264Z"
  },
  "cards": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cards",
    "last_verified": "2025-09-16T19:53:28.478Z"
  },
  "careers": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.careers",
    "last_verified": "2025-09-16T19:53:28.484Z"
  },
  "care": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.care",
    "last_verified": "2025-09-16T19:53:28.485Z"
  },
  "casino": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.casino",
    "last_verified": "2025-09-16T19:53:30.739Z"
  },
  "cash": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cash",
    "last_verified": "2025-09-16T19:53:30.740Z"
  },
  "casa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.casa",
    "last_verified": "2025-09-16T19:53:30.740Z"
  },
  "cars": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cars",
    "last_verified": "2025-09-16T19:53:30.740Z"
  },
  "case": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.case",
    "last_verified": "2025-09-16T19:53:30.750Z"
  },
  "catering": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.catering",
    "last_verified": "2025-09-16T19:53:33.001Z"
  },
  "cat": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cat",
    "last_verified": "2025-09-16T19:53:33.001Z"
  },
  "cba": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cba",
    "last_verified": "2025-09-16T19:53:33.073Z"
  },
  "catholic": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.catholic",
    "last_verified": "2025-09-16T19:53:33.074Z"
  },
  "center": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.center",
    "last_verified": "2025-09-16T19:53:35.398Z"
  },
  "cc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "ccwhois.verisign-grs.com",
    "last_verified": "2025-09-16T19:53:35.398Z"
  },
  "ceo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ceo",
    "last_verified": "2025-09-16T19:53:35.403Z"
  },
  "cern": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cern",
    "last_verified": "2025-09-16T19:53:37.613Z"
  },
  "cfd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cfd",
    "last_verified": "2025-09-16T19:53:37.615Z"
  },
  "cf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dot.cf",
    "last_verified": "2025-09-16T19:53:37.620Z"
  },
  "cfa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cfa",
    "last_verified": "2025-09-16T19:53:37.621Z"
  },
  "chanel": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.chanel",
    "last_verified": "2025-09-16T19:53:39.952Z"
  },
  "charity": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.charity",
    "last_verified": "2025-09-16T19:53:39.953Z"
  },
  "ch": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ch",
    "last_verified": "2025-09-16T19:53:39.954Z"
  },
  "chat": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.chat",
    "last_verified": "2025-09-16T19:53:42.160Z"
  },
  "cheap": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cheap",
    "last_verified": "2025-09-16T19:53:42.161Z"
  },
  "chintai": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.chintai",
    "last_verified": "2025-09-16T19:53:42.169Z"
  },
  "christmas": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.christmas",
    "last_verified": "2025-09-16T19:53:42.169Z"
  },
  "cipriani": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cipriani",
    "last_verified": "2025-09-16T19:53:44.442Z"
  },
  "ci": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ci",
    "last_verified": "2025-09-16T19:53:44.445Z"
  },
  "church": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.church",
    "last_verified": "2025-09-16T19:53:44.445Z"
  },
  "city": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.city",
    "last_verified": "2025-09-16T19:53:47.073Z"
  },
  "citadel": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.citadel",
    "last_verified": "2025-09-16T19:53:47.111Z"
  },
  "cl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cl",
    "last_verified": "2025-09-16T19:53:49.326Z"
  },
  "cleaning": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cleaning",
    "last_verified": "2025-09-16T19:53:49.326Z"
  },
  "claims": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.claims",
    "last_verified": "2025-09-16T19:53:49.332Z"
  },
  "click": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:53:49.333Z"
  },
  "clinic": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.clinic",
    "last_verified": "2025-09-16T19:53:49.334Z"
  },
  "clinique": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.clinique",
    "last_verified": "2025-09-16T19:53:51.649Z"
  },
  "clothing": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.clothing",
    "last_verified": "2025-09-16T19:53:51.649Z"
  },
  "cloud": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cloud",
    "last_verified": "2025-09-16T19:53:51.656Z"
  },
  "clubmed": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.clubmed",
    "last_verified": "2025-09-16T19:53:51.656Z"
  },
  "club": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.club",
    "last_verified": "2025-09-16T19:53:51.657Z"
  },
  "codes": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.codes",
    "last_verified": "2025-09-16T19:53:53.969Z"
  },
  "coach": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.coach",
    "last_verified": "2025-09-16T19:53:53.969Z"
  },
  "cn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.cnnic.cn",
    "last_verified": "2025-09-16T19:53:53.970Z"
  },
  "cm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cm",
    "last_verified": "2025-09-16T19:53:53.970Z"
  },
  "co": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.co",
    "last_verified": "2025-09-16T19:53:53.971Z"
  },
  "coffee": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.coffee",
    "last_verified": "2025-09-16T19:53:56.176Z"
  },
  "com": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.verisign-grs.com",
    "last_verified": "2025-09-16T19:53:56.182Z"
  },
  "college": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.college",
    "last_verified": "2025-09-16T19:53:56.182Z"
  },
  "cologne": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ryce-rsp.com",
    "last_verified": "2025-09-16T19:53:56.184Z"
  },
  "commbank": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.commbank",
    "last_verified": "2025-09-16T19:53:56.188Z"
  },
  "community": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.community",
    "last_verified": "2025-09-16T19:53:58.392Z"
  },
  "company": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.company",
    "last_verified": "2025-09-16T19:53:58.420Z"
  },
  "comsec": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.comsec",
    "last_verified": "2025-09-16T19:53:58.420Z"
  },
  "computer": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.computer",
    "last_verified": "2025-09-16T19:53:58.421Z"
  },
  "compare": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.compare",
    "last_verified": "2025-09-16T19:53:58.421Z"
  },
  "condos": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.condos",
    "last_verified": "2025-09-16T19:54:00.748Z"
  },
  "construction": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.construction",
    "last_verified": "2025-09-16T19:54:00.788Z"
  },
  "consulting": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.consulting",
    "last_verified": "2025-09-16T19:54:00.789Z"
  },
  "contact": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.contact",
    "last_verified": "2025-09-16T19:54:00.789Z"
  },
  "contractors": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.contractors",
    "last_verified": "2025-09-16T19:54:00.790Z"
  },
  "coop": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.coop",
    "last_verified": "2025-09-16T19:54:03.005Z"
  },
  "cooking": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cooking",
    "last_verified": "2025-09-16T19:54:03.006Z"
  },
  "corsica": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.corsica",
    "last_verified": "2025-09-16T19:54:03.007Z"
  },
  "cool": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cool",
    "last_verified": "2025-09-16T19:54:03.008Z"
  },
  "country": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:54:03.013Z"
  },
  "coupons": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.coupons",
    "last_verified": "2025-09-16T19:54:05.221Z"
  },
  "coupon": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.coupon",
    "last_verified": "2025-09-16T19:54:05.222Z"
  },
  "cpa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cpa",
    "last_verified": "2025-09-16T19:54:05.224Z"
  },
  "courses": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.courses",
    "last_verified": "2025-09-16T19:54:05.225Z"
  },
  "cr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cr",
    "last_verified": "2025-09-16T19:54:05.226Z"
  },
  "cricket": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cricket",
    "last_verified": "2025-09-16T19:54:07.608Z"
  },
  "crown": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.crown",
    "last_verified": "2025-09-16T19:54:07.608Z"
  },
  "creditunion": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.creditunion",
    "last_verified": "2025-09-16T19:54:07.608Z"
  },
  "credit": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.credit",
    "last_verified": "2025-09-16T19:54:07.608Z"
  },
  "creditcard": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.creditcard",
    "last_verified": "2025-09-16T19:54:07.609Z"
  },
  "cuisinella": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cuisinella",
    "last_verified": "2025-09-16T19:54:09.823Z"
  },
  "cruises": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cruises",
    "last_verified": "2025-09-16T19:54:09.824Z"
  },
  "cruise": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cruise",
    "last_verified": "2025-09-16T19:54:09.825Z"
  },
  "crs": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.crs",
    "last_verified": "2025-09-16T19:54:09.827Z"
  },
  "cx": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cx",
    "last_verified": "2025-09-16T19:54:12.034Z"
  },
  "cv": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cv",
    "last_verified": "2025-09-16T19:54:12.038Z"
  },
  "cz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cz",
    "last_verified": "2025-09-16T19:54:14.355Z"
  },
  "dance": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dance",
    "last_verified": "2025-09-16T19:54:14.357Z"
  },
  "data": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.data",
    "last_verified": "2025-09-16T19:54:14.357Z"
  },
  "cyou": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.cyou",
    "last_verified": "2025-09-16T19:54:14.359Z"
  },
  "date": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.date",
    "last_verified": "2025-09-16T19:54:16.573Z"
  },
  "datsun": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:54:16.586Z"
  },
  "dating": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dating",
    "last_verified": "2025-09-16T19:54:16.589Z"
  },
  "dds": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dds",
    "last_verified": "2025-09-16T19:54:18.791Z"
  },
  "de": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.denic.de",
    "last_verified": "2025-09-16T19:54:18.793Z"
  },
  "dealer": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dealer",
    "last_verified": "2025-09-16T19:54:18.800Z"
  },
  "deals": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.deals",
    "last_verified": "2025-09-16T19:54:18.805Z"
  },
  "degree": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.degree",
    "last_verified": "2025-09-16T19:54:21.106Z"
  },
  "delivery": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.delivery",
    "last_verified": "2025-09-16T19:54:21.107Z"
  },
  "delta": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.delta",
    "last_verified": "2025-09-16T19:54:21.107Z"
  },
  "deloitte": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.deloitte",
    "last_verified": "2025-09-16T19:54:21.107Z"
  },
  "dentist": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dentist",
    "last_verified": "2025-09-16T19:54:23.351Z"
  },
  "democrat": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.democrat",
    "last_verified": "2025-09-16T19:54:23.354Z"
  },
  "dental": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dental",
    "last_verified": "2025-09-16T19:54:23.354Z"
  },
  "design": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.design",
    "last_verified": "2025-09-16T19:54:23.355Z"
  },
  "diet": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.diet",
    "last_verified": "2025-09-16T19:54:25.571Z"
  },
  "diamonds": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.diamonds",
    "last_verified": "2025-09-16T19:54:25.572Z"
  },
  "digital": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.digital",
    "last_verified": "2025-09-16T19:54:25.574Z"
  },
  "discount": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.discount",
    "last_verified": "2025-09-16T19:54:27.886Z"
  },
  "direct": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.direct",
    "last_verified": "2025-09-16T19:54:27.887Z"
  },
  "discover": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.discover",
    "last_verified": "2025-09-16T19:54:27.887Z"
  },
  "dish": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dish",
    "last_verified": "2025-09-16T19:54:27.888Z"
  },
  "directory": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.directory",
    "last_verified": "2025-09-16T19:54:27.888Z"
  },
  "diy": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:54:30.096Z"
  },
  "dk": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.punktum.dk",
    "last_verified": "2025-09-16T19:54:30.099Z"
  },
  "dnp": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dnp",
    "last_verified": "2025-09-16T19:54:30.103Z"
  },
  "dm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dmdomains.dm",
    "last_verified": "2025-09-16T19:54:30.106Z"
  },
  "do": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.do",
    "last_verified": "2025-09-16T19:54:32.313Z"
  },
  "doctor": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.doctor",
    "last_verified": "2025-09-16T19:54:32.317Z"
  },
  "domains": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.domains",
    "last_verified": "2025-09-16T19:54:32.319Z"
  },
  "dog": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dog",
    "last_verified": "2025-09-16T19:54:32.320Z"
  },
  "download": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.download",
    "last_verified": "2025-09-16T19:54:34.585Z"
  },
  "dot": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dot",
    "last_verified": "2025-09-16T19:54:34.585Z"
  },
  "dubai": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dubai",
    "last_verified": "2025-09-16T19:54:34.586Z"
  },
  "dtv": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dtv",
    "last_verified": "2025-09-16T19:54:34.586Z"
  },
  "dunlop": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dunlop",
    "last_verified": "2025-09-16T19:54:36.794Z"
  },
  "durban": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.durban",
    "last_verified": "2025-09-16T19:54:36.795Z"
  },
  "dvr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dvr",
    "last_verified": "2025-09-16T19:54:36.799Z"
  },
  "dvag": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dvag",
    "last_verified": "2025-09-16T19:54:36.804Z"
  },
  "ec": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ec",
    "last_verified": "2025-09-16T19:54:39.115Z"
  },
  "dz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dz",
    "last_verified": "2025-09-16T19:54:39.116Z"
  },
  "eco": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.eco",
    "last_verified": "2025-09-16T19:54:39.118Z"
  },
  "earth": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.earth",
    "last_verified": "2025-09-16T19:54:39.118Z"
  },
  "education": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.education",
    "last_verified": "2025-09-16T19:54:41.404Z"
  },
  "ee": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tld.ee",
    "last_verified": "2025-09-16T19:54:41.405Z"
  },
  "edeka": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.edeka",
    "last_verified": "2025-09-16T19:54:41.405Z"
  },
  "edu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.educause.edu",
    "last_verified": "2025-09-16T19:54:41.405Z"
  },
  "emerck": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.emerck",
    "last_verified": "2025-09-16T19:54:43.611Z"
  },
  "email": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.email",
    "last_verified": "2025-09-16T19:54:43.612Z"
  },
  "energy": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.energy",
    "last_verified": "2025-09-16T19:54:43.616Z"
  },
  "engineer": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.engineer",
    "last_verified": "2025-09-16T19:54:43.618Z"
  },
  "engineering": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.engineering",
    "last_verified": "2025-09-16T19:54:43.626Z"
  },
  "equipment": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.equipment",
    "last_verified": "2025-09-16T19:54:45.851Z"
  },
  "ericsson": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ericsson",
    "last_verified": "2025-09-16T19:54:45.851Z"
  },
  "epson": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.epson",
    "last_verified": "2025-09-16T19:54:45.851Z"
  },
  "enterprises": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.enterprises",
    "last_verified": "2025-09-16T19:54:45.851Z"
  },
  "es": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.es",
    "last_verified": "2025-09-16T19:54:48.144Z"
  },
  "estate": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.estate",
    "last_verified": "2025-09-16T19:54:48.144Z"
  },
  "erni": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.erni",
    "last_verified": "2025-09-16T19:54:48.144Z"
  },
  "eu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.eu",
    "last_verified": "2025-09-16T19:54:50.348Z"
  },
  "events": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.events",
    "last_verified": "2025-09-16T19:54:50.348Z"
  },
  "eurovision": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.eurovision",
    "last_verified": "2025-09-16T19:54:50.349Z"
  },
  "eus": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.eus",
    "last_verified": "2025-09-16T19:54:50.352Z"
  },
  "exchange": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.exchange",
    "last_verified": "2025-09-16T19:54:50.358Z"
  },
  "express": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.express",
    "last_verified": "2025-09-16T19:54:52.620Z"
  },
  "expert": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.expert",
    "last_verified": "2025-09-16T19:54:52.621Z"
  },
  "fage": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fage",
    "last_verified": "2025-09-16T19:54:52.624Z"
  },
  "exposed": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.exposed",
    "last_verified": "2025-09-16T19:54:52.625Z"
  },
  "extraspace": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.extraspace",
    "last_verified": "2025-09-16T19:54:52.627Z"
  },
  "faith": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.faith",
    "last_verified": "2025-09-16T19:54:55.034Z"
  },
  "family": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.family",
    "last_verified": "2025-09-16T19:54:55.035Z"
  },
  "fail": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fail",
    "last_verified": "2025-09-16T19:54:55.035Z"
  },
  "fan": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fan",
    "last_verified": "2025-09-16T19:54:55.035Z"
  },
  "farm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.farm",
    "last_verified": "2025-09-16T19:54:57.242Z"
  },
  "fashion": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fashion",
    "last_verified": "2025-09-16T19:54:57.245Z"
  },
  "fans": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fans",
    "last_verified": "2025-09-16T19:54:57.246Z"
  },
  "ferrari": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ferrari",
    "last_verified": "2025-09-16T19:54:59.488Z"
  },
  "fi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.fi",
    "last_verified": "2025-09-16T19:54:59.489Z"
  },
  "fedex": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fedex",
    "last_verified": "2025-09-16T19:54:59.489Z"
  },
  "feedback": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.click",
    "last_verified": "2025-09-16T19:54:59.489Z"
  },
  "film": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.film",
    "last_verified": "2025-09-16T19:55:01.782Z"
  },
  "finance": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.finance",
    "last_verified": "2025-09-16T19:55:01.782Z"
  },
  "fidelity": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fidelity",
    "last_verified": "2025-09-16T19:55:01.782Z"
  },
  "fido": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fido",
    "last_verified": "2025-09-16T19:55:01.782Z"
  },
  "firmdale": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.firmdale",
    "last_verified": "2025-09-16T19:55:03.988Z"
  },
  "firestone": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.firestone",
    "last_verified": "2025-09-16T19:55:03.989Z"
  },
  "financial": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.financial",
    "last_verified": "2025-09-16T19:55:03.990Z"
  },
  "fish": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fish",
    "last_verified": "2025-09-16T19:55:03.994Z"
  },
  "fishing": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fishing",
    "last_verified": "2025-09-16T19:55:06.263Z"
  },
  "fit": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fit",
    "last_verified": "2025-09-16T19:55:06.263Z"
  },
  "fj": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "www.whois.fj",
    "last_verified": "2025-09-16T19:55:06.264Z"
  },
  "fitness": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fitness",
    "last_verified": "2025-09-16T19:55:06.265Z"
  },
  "flowers": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.flowers",
    "last_verified": "2025-09-16T19:55:08.522Z"
  },
  "flights": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.flights",
    "last_verified": "2025-09-16T19:55:08.522Z"
  },
  "florist": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.florist",
    "last_verified": "2025-09-16T19:55:08.523Z"
  },
  "food": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:55:10.845Z"
  },
  "fo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fo",
    "last_verified": "2025-09-16T19:55:10.845Z"
  },
  "fm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fm",
    "last_verified": "2025-09-16T19:55:10.846Z"
  },
  "football": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.football",
    "last_verified": "2025-09-16T19:55:13.094Z"
  },
  "forex": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.forex",
    "last_verified": "2025-09-16T19:55:13.096Z"
  },
  "forsale": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.forsale",
    "last_verified": "2025-09-16T19:55:13.096Z"
  },
  "forum": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.click",
    "last_verified": "2025-09-16T19:55:13.096Z"
  },
  "fresenius": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fresenius",
    "last_verified": "2025-09-16T19:55:15.429Z"
  },
  "fr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fr",
    "last_verified": "2025-09-16T19:55:15.430Z"
  },
  "fox": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fox",
    "last_verified": "2025-09-16T19:55:15.701Z"
  },
  "foundation": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.foundation",
    "last_verified": "2025-09-16T19:55:15.702Z"
  },
  "frl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.frl",
    "last_verified": "2025-09-16T19:55:17.911Z"
  },
  "fujitsu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:55:17.915Z"
  },
  "frogans": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.frogans",
    "last_verified": "2025-09-16T19:55:17.916Z"
  },
  "fund": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fund",
    "last_verified": "2025-09-16T19:55:20.124Z"
  },
  "fun": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fun",
    "last_verified": "2025-09-16T19:55:20.124Z"
  },
  "futbol": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.futbol",
    "last_verified": "2025-09-16T19:55:20.131Z"
  },
  "furniture": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.furniture",
    "last_verified": "2025-09-16T19:55:20.133Z"
  },
  "fyi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.fyi",
    "last_verified": "2025-09-16T19:55:20.141Z"
  },
  "gallery": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gallery",
    "last_verified": "2025-09-16T19:55:22.450Z"
  },
  "gallo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gallo",
    "last_verified": "2025-09-16T19:55:22.450Z"
  },
  "gallup": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gallup",
    "last_verified": "2025-09-16T19:55:22.452Z"
  },
  "gal": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gal",
    "last_verified": "2025-09-16T19:55:22.452Z"
  },
  "games": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.games",
    "last_verified": "2025-09-16T19:55:24.663Z"
  },
  "gay": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gay",
    "last_verified": "2025-09-16T19:55:24.673Z"
  },
  "garden": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.garden",
    "last_verified": "2025-09-16T19:55:24.674Z"
  },
  "game": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.game",
    "last_verified": "2025-09-16T19:55:24.674Z"
  },
  "ge": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ge",
    "last_verified": "2025-09-16T19:55:27.054Z"
  },
  "gdn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gdn",
    "last_verified": "2025-09-16T19:55:27.055Z"
  },
  "gd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gd",
    "last_verified": "2025-09-16T19:55:27.055Z"
  },
  "gent": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gent",
    "last_verified": "2025-09-16T19:55:29.309Z"
  },
  "gea": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gea",
    "last_verified": "2025-09-16T19:55:29.309Z"
  },
  "george": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.george",
    "last_verified": "2025-09-16T19:55:29.310Z"
  },
  "genting": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.genting",
    "last_verified": "2025-09-16T19:55:29.310Z"
  },
  "gf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.mediaserv.net",
    "last_verified": "2025-09-16T19:55:29.389Z"
  },
  "gg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gg",
    "last_verified": "2025-09-16T19:55:31.600Z"
  },
  "ggee": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ggee",
    "last_verified": "2025-09-16T19:55:31.601Z"
  },
  "gh": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gh",
    "last_verified": "2025-09-16T19:55:31.601Z"
  },
  "gift": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:55:31.602Z"
  },
  "gi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.identitydigital.services",
    "last_verified": "2025-09-16T19:55:31.613Z"
  },
  "gifts": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gifts",
    "last_verified": "2025-09-16T19:55:33.828Z"
  },
  "glass": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.glass",
    "last_verified": "2025-09-16T19:55:33.828Z"
  },
  "giving": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.giving",
    "last_verified": "2025-09-16T19:55:33.829Z"
  },
  "gl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gl",
    "last_verified": "2025-09-16T19:55:33.829Z"
  },
  "gives": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gives",
    "last_verified": "2025-09-16T19:55:33.830Z"
  },
  "gmbh": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmbh",
    "last_verified": "2025-09-16T19:55:38.840Z"
  },
  "gmx": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmx",
    "last_verified": "2025-09-16T19:55:38.846Z"
  },
  "gn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ande.gov.gn",
    "last_verified": "2025-09-16T19:55:38.848Z"
  },
  "godaddy": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.godaddy",
    "last_verified": "2025-09-16T19:55:38.849Z"
  },
  "gmo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:55:38.849Z"
  },
  "gold": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gold",
    "last_verified": "2025-09-16T19:55:41.056Z"
  },
  "goldpoint": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.goldpoint",
    "last_verified": "2025-09-16T19:55:41.059Z"
  },
  "golf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.golf",
    "last_verified": "2025-09-16T19:55:41.063Z"
  },
  "goodyear": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.goodyear",
    "last_verified": "2025-09-16T19:55:41.064Z"
  },
  "goo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:55:41.067Z"
  },
  "gov": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gov",
    "last_verified": "2025-09-16T19:55:43.517Z"
  },
  "gop": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gop",
    "last_verified": "2025-09-16T19:55:43.518Z"
  },
  "gp": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gp",
    "last_verified": "2025-09-16T19:55:45.729Z"
  },
  "graphics": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.graphics",
    "last_verified": "2025-09-16T19:55:45.781Z"
  },
  "gq": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dominio.gq",
    "last_verified": "2025-09-16T19:55:45.782Z"
  },
  "grocery": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.grocery",
    "last_verified": "2025-09-16T19:55:48.004Z"
  },
  "gripe": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gripe",
    "last_verified": "2025-09-16T19:55:48.004Z"
  },
  "gratis": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gratis",
    "last_verified": "2025-09-16T19:55:48.005Z"
  },
  "group": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.group",
    "last_verified": "2025-09-16T19:55:48.010Z"
  },
  "gs": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gs",
    "last_verified": "2025-09-16T19:55:50.276Z"
  },
  "guitars": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.guitars",
    "last_verified": "2025-09-16T19:55:52.494Z"
  },
  "guru": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.guru",
    "last_verified": "2025-09-16T19:55:52.506Z"
  },
  "gy": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.gy",
    "last_verified": "2025-09-16T19:55:52.507Z"
  },
  "guide": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.guide",
    "last_verified": "2025-09-16T19:55:52.507Z"
  },
  "hair": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hair",
    "last_verified": "2025-09-16T19:55:54.712Z"
  },
  "hamburg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hamburg",
    "last_verified": "2025-09-16T19:55:54.720Z"
  },
  "haus": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.haus",
    "last_verified": "2025-09-16T19:55:54.722Z"
  },
  "hdfc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hdfc",
    "last_verified": "2025-09-16T19:55:57.015Z"
  },
  "hdfcbank": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hdfcbank",
    "last_verified": "2025-09-16T19:55:57.016Z"
  },
  "healthcare": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.healthcare",
    "last_verified": "2025-09-16T19:55:57.016Z"
  },
  "help": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.help",
    "last_verified": "2025-09-16T19:55:57.016Z"
  },
  "hermes": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hermes",
    "last_verified": "2025-09-16T19:55:59.334Z"
  },
  "helsinki": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.helsinki",
    "last_verified": "2025-09-16T19:55:59.335Z"
  },
  "hiphop": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hiphop",
    "last_verified": "2025-09-16T19:55:59.335Z"
  },
  "hisamitsu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:55:59.344Z"
  },
  "hiv": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:56:01.570Z"
  },
  "hkt": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hkt",
    "last_verified": "2025-09-16T19:56:01.571Z"
  },
  "hm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.hm",
    "last_verified": "2025-09-16T19:56:01.580Z"
  },
  "hitachi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:56:01.581Z"
  },
  "hk": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.hkirc.hk",
    "last_verified": "2025-09-16T19:56:01.581Z"
  },
  "hn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hn",
    "last_verified": "2025-09-16T19:56:03.886Z"
  },
  "holdings": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.holdings",
    "last_verified": "2025-09-16T19:56:03.886Z"
  },
  "homedepot": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.homedepot",
    "last_verified": "2025-09-16T19:56:03.886Z"
  },
  "holiday": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.holiday",
    "last_verified": "2025-09-16T19:56:03.887Z"
  },
  "hockey": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hockey",
    "last_verified": "2025-09-16T19:56:03.888Z"
  },
  "homes": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.homes",
    "last_verified": "2025-09-16T19:56:06.107Z"
  },
  "honda": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.honda",
    "last_verified": "2025-09-16T19:56:06.107Z"
  },
  "horse": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.horse",
    "last_verified": "2025-09-16T19:56:06.112Z"
  },
  "hospital": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hospital",
    "last_verified": "2025-09-16T19:56:08.321Z"
  },
  "hosting": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hosting",
    "last_verified": "2025-09-16T19:56:08.323Z"
  },
  "host": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.host",
    "last_verified": "2025-09-16T19:56:08.324Z"
  },
  "hotels": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hotels",
    "last_verified": "2025-09-16T19:56:08.329Z"
  },
  "hr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dns.hr",
    "last_verified": "2025-09-16T19:56:10.582Z"
  },
  "house": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.house",
    "last_verified": "2025-09-16T19:56:10.583Z"
  },
  "hu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hu",
    "last_verified": "2025-09-16T19:56:12.801Z"
  },
  "hughes": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hughes",
    "last_verified": "2025-09-16T19:56:12.803Z"
  },
  "ht": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ht",
    "last_verified": "2025-09-16T19:56:12.803Z"
  },
  "hyundai": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.hyundai",
    "last_verified": "2025-09-16T19:56:12.811Z"
  },
  "ibm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ibm",
    "last_verified": "2025-09-16T19:56:15.130Z"
  },
  "icbc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.icbc",
    "last_verified": "2025-09-16T19:56:15.131Z"
  },
  "id": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.id",
    "last_verified": "2025-09-16T19:56:15.135Z"
  },
  "ice": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ice",
    "last_verified": "2025-09-16T19:56:15.135Z"
  },
  "icu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.icu",
    "last_verified": "2025-09-16T19:56:15.136Z"
  },
  "il": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.isoc.org.il",
    "last_verified": "2025-09-16T19:56:17.403Z"
  },
  "ikano": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ikano",
    "last_verified": "2025-09-16T19:56:17.404Z"
  },
  "ifm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ifm",
    "last_verified": "2025-09-16T19:56:17.404Z"
  },
  "ie": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.weare.ie",
    "last_verified": "2025-09-16T19:56:17.405Z"
  },
  "imamat": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.imamat",
    "last_verified": "2025-09-16T19:56:19.629Z"
  },
  "immo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.immo",
    "last_verified": "2025-09-16T19:56:19.650Z"
  },
  "immobilien": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.immobilien",
    "last_verified": "2025-09-16T19:56:19.651Z"
  },
  "im": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.im",
    "last_verified": "2025-09-16T19:56:19.651Z"
  },
  "infiniti": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:56:21.882Z"
  },
  "inc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.inc",
    "last_verified": "2025-09-16T19:56:21.883Z"
  },
  "in": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T19:56:21.884Z"
  },
  "industries": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.industries",
    "last_verified": "2025-09-16T19:56:21.885Z"
  },
  "insure": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.insure",
    "last_verified": "2025-09-16T19:56:24.183Z"
  },
  "ink": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ink",
    "last_verified": "2025-09-16T19:56:24.184Z"
  },
  "institute": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.institute",
    "last_verified": "2025-09-16T19:56:24.184Z"
  },
  "insurance": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.insurance",
    "last_verified": "2025-09-16T19:56:24.186Z"
  },
  "int": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.iana.org",
    "last_verified": "2025-09-16T19:56:26.480Z"
  },
  "international": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.international",
    "last_verified": "2025-09-16T19:56:26.480Z"
  },
  "investments": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.investments",
    "last_verified": "2025-09-16T19:56:26.480Z"
  },
  "is": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.isnic.is",
    "last_verified": "2025-09-16T19:56:28.714Z"
  },
  "iq": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.cmc.iq",
    "last_verified": "2025-09-16T19:56:28.715Z"
  },
  "irish": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.irish",
    "last_verified": "2025-09-16T19:56:28.716Z"
  },
  "ir": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ir",
    "last_verified": "2025-09-16T19:56:28.716Z"
  },
  "istanbul": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.istanbul",
    "last_verified": "2025-09-16T19:56:31.102Z"
  },
  "ismaili": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ismaili",
    "last_verified": "2025-09-16T19:56:31.103Z"
  },
  "ist": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ist",
    "last_verified": "2025-09-16T19:56:31.103Z"
  },
  "it": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.it",
    "last_verified": "2025-09-16T19:56:31.104Z"
  },
  "jcb": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:56:33.338Z"
  },
  "jaguar": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.jaguar",
    "last_verified": "2025-09-16T19:56:33.339Z"
  },
  "itv": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.itv",
    "last_verified": "2025-09-16T19:56:33.339Z"
  },
  "java": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.java",
    "last_verified": "2025-09-16T19:56:33.339Z"
  },
  "je": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.je",
    "last_verified": "2025-09-16T19:56:33.340Z"
  },
  "jeep": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.jeep",
    "last_verified": "2025-09-16T19:56:35.555Z"
  },
  "jio": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.jio",
    "last_verified": "2025-09-16T19:56:35.556Z"
  },
  "jetzt": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.jetzt",
    "last_verified": "2025-09-16T19:56:35.557Z"
  },
  "jewelry": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.jewelry",
    "last_verified": "2025-09-16T19:56:35.558Z"
  },
  "jll": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.jll",
    "last_verified": "2025-09-16T19:56:35.563Z"
  },
  "joburg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.joburg",
    "last_verified": "2025-09-16T19:56:40.092Z"
  },
  "jp": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.jprs.jp",
    "last_verified": "2025-09-16T19:56:40.101Z"
  },
  "juniper": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.juniper",
    "last_verified": "2025-09-16T19:56:42.320Z"
  },
  "juegos": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.uniregistry.net",
    "last_verified": "2025-09-16T19:56:42.321Z"
  },
  "jprs": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.jprs",
    "last_verified": "2025-09-16T19:56:42.327Z"
  },
  "kddi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kddi",
    "last_verified": "2025-09-16T19:56:42.333Z"
  },
  "kaufen": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kaufen",
    "last_verified": "2025-09-16T19:56:42.333Z"
  },
  "kg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.kg",
    "last_verified": "2025-09-16T19:56:44.662Z"
  },
  "ke": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.kenic.or.ke",
    "last_verified": "2025-09-16T19:56:44.662Z"
  },
  "kerryproperties": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kerryproperties",
    "last_verified": "2025-09-16T19:56:44.663Z"
  },
  "kerryhotels": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kerryhotels",
    "last_verified": "2025-09-16T19:56:44.664Z"
  },
  "kfh": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kfh",
    "last_verified": "2025-09-16T19:56:44.664Z"
  },
  "kids": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kids",
    "last_verified": "2025-09-16T19:56:47.000Z"
  },
  "kia": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kia",
    "last_verified": "2025-09-16T19:56:47.003Z"
  },
  "ki": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ki",
    "last_verified": "2025-09-16T19:56:47.009Z"
  },
  "kiwi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kiwi",
    "last_verified": "2025-09-16T19:56:49.226Z"
  },
  "kitchen": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kitchen",
    "last_verified": "2025-09-16T19:56:49.228Z"
  },
  "kn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kn",
    "last_verified": "2025-09-16T19:56:49.228Z"
  },
  "komatsu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.komatsu",
    "last_verified": "2025-09-16T19:56:51.539Z"
  },
  "koeln": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ryce-rsp.com",
    "last_verified": "2025-09-16T19:56:51.540Z"
  },
  "kosher": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kosher",
    "last_verified": "2025-09-16T19:56:51.541Z"
  },
  "krd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.krd",
    "last_verified": "2025-09-16T19:56:53.779Z"
  },
  "kuokgroup": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kuokgroup",
    "last_verified": "2025-09-16T19:56:53.780Z"
  },
  "kr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.kr",
    "last_verified": "2025-09-16T19:56:53.780Z"
  },
  "la": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.la",
    "last_verified": "2025-09-16T19:56:56.103Z"
  },
  "kz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kz",
    "last_verified": "2025-09-16T19:56:56.104Z"
  },
  "ky": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.kyregistry.ky",
    "last_verified": "2025-09-16T19:56:56.104Z"
  },
  "kyoto": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kyoto",
    "last_verified": "2025-09-16T19:56:56.104Z"
  },
  "lamer": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lamer",
    "last_verified": "2025-09-16T19:56:58.371Z"
  },
  "landrover": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.landrover",
    "last_verified": "2025-09-16T19:56:58.371Z"
  },
  "lamborghini": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lamborghini",
    "last_verified": "2025-09-16T19:56:58.371Z"
  },
  "land": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.land",
    "last_verified": "2025-09-16T19:56:58.372Z"
  },
  "lacaixa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lacaixa",
    "last_verified": "2025-09-16T19:56:58.372Z"
  },
  "lat": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lat",
    "last_verified": "2025-09-16T19:57:00.584Z"
  },
  "lasalle": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lasalle",
    "last_verified": "2025-09-16T19:57:00.590Z"
  },
  "latino": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.latino",
    "last_verified": "2025-09-16T19:57:00.602Z"
  },
  "latrobe": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.latrobe",
    "last_verified": "2025-09-16T19:57:00.603Z"
  },
  "lds": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lds",
    "last_verified": "2025-09-16T19:57:03.031Z"
  },
  "lawyer": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lawyer",
    "last_verified": "2025-09-16T19:57:03.032Z"
  },
  "law": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.law",
    "last_verified": "2025-09-16T19:57:03.033Z"
  },
  "lb": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.lbdr.org.lb",
    "last_verified": "2025-09-16T19:57:03.034Z"
  },
  "lego": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lego",
    "last_verified": "2025-09-16T19:57:05.350Z"
  },
  "legal": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.legal",
    "last_verified": "2025-09-16T19:57:05.351Z"
  },
  "lefrak": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lefrak",
    "last_verified": "2025-09-16T19:57:05.351Z"
  },
  "lease": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lease",
    "last_verified": "2025-09-16T19:57:05.351Z"
  },
  "leclerc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.leclerc",
    "last_verified": "2025-09-16T19:57:05.351Z"
  },
  "lexus": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lexus",
    "last_verified": "2025-09-16T19:57:07.575Z"
  },
  "lidl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lidl",
    "last_verified": "2025-09-16T19:57:07.588Z"
  },
  "life": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.life",
    "last_verified": "2025-09-16T19:57:07.589Z"
  },
  "li": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.li",
    "last_verified": "2025-09-16T19:57:07.589Z"
  },
  "lifeinsurance": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lifeinsurance",
    "last_verified": "2025-09-16T19:57:09.821Z"
  },
  "lighting": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lighting",
    "last_verified": "2025-09-16T19:57:09.867Z"
  },
  "lifestyle": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:57:10.169Z"
  },
  "link": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:57:12.447Z"
  },
  "limited": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.limited",
    "last_verified": "2025-09-16T19:57:12.448Z"
  },
  "live": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.live",
    "last_verified": "2025-09-16T19:57:12.448Z"
  },
  "limo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.limo",
    "last_verified": "2025-09-16T19:57:12.449Z"
  },
  "living": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:57:14.679Z"
  },
  "loan": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.loan",
    "last_verified": "2025-09-16T19:57:14.679Z"
  },
  "llp": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.llp",
    "last_verified": "2025-09-16T19:57:14.680Z"
  },
  "london": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.london",
    "last_verified": "2025-09-16T19:57:16.892Z"
  },
  "loans": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.loans",
    "last_verified": "2025-09-16T19:57:16.893Z"
  },
  "lol": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lol",
    "last_verified": "2025-09-16T19:57:16.893Z"
  },
  "locker": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.locker",
    "last_verified": "2025-09-16T19:57:16.893Z"
  },
  "lplfinancial": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lplfinancial",
    "last_verified": "2025-09-16T19:57:19.265Z"
  },
  "lotte": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lotte",
    "last_verified": "2025-09-16T19:57:19.266Z"
  },
  "lpl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lpl",
    "last_verified": "2025-09-16T19:57:19.267Z"
  },
  "love": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.love",
    "last_verified": "2025-09-16T19:57:19.268Z"
  },
  "lt": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.domreg.lt",
    "last_verified": "2025-09-16T19:57:21.478Z"
  },
  "ltd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ltd",
    "last_verified": "2025-09-16T19:57:21.486Z"
  },
  "ltda": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ltda",
    "last_verified": "2025-09-16T19:57:21.488Z"
  },
  "ls": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ls",
    "last_verified": "2025-09-16T19:57:21.492Z"
  },
  "luxe": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.luxe",
    "last_verified": "2025-09-16T19:57:23.705Z"
  },
  "lu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dns.lu",
    "last_verified": "2025-09-16T19:57:23.706Z"
  },
  "lundbeck": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lundbeck",
    "last_verified": "2025-09-16T19:57:23.715Z"
  },
  "lv": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.lv",
    "last_verified": "2025-09-16T19:57:23.715Z"
  },
  "luxury": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.luxury",
    "last_verified": "2025-09-16T19:57:23.716Z"
  },
  "madrid": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.madrid",
    "last_verified": "2025-09-16T19:57:26.016Z"
  },
  "maif": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.maif",
    "last_verified": "2025-09-16T19:57:26.017Z"
  },
  "ma": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registre.ma",
    "last_verified": "2025-09-16T19:57:26.017Z"
  },
  "maison": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.maison",
    "last_verified": "2025-09-16T19:57:26.018Z"
  },
  "makeup": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.makeup",
    "last_verified": "2025-09-16T19:57:28.227Z"
  },
  "mango": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mango",
    "last_verified": "2025-09-16T19:57:28.227Z"
  },
  "man": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.man",
    "last_verified": "2025-09-16T19:57:28.228Z"
  },
  "management": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.management",
    "last_verified": "2025-09-16T19:57:28.237Z"
  },
  "marketing": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.marketing",
    "last_verified": "2025-09-16T19:57:30.445Z"
  },
  "markets": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.markets",
    "last_verified": "2025-09-16T19:57:30.447Z"
  },
  "marriott": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.marriott",
    "last_verified": "2025-09-16T19:57:30.447Z"
  },
  "market": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.market",
    "last_verified": "2025-09-16T19:57:30.448Z"
  },
  "mckinsey": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mckinsey",
    "last_verified": "2025-09-16T19:57:32.755Z"
  },
  "mba": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mba",
    "last_verified": "2025-09-16T19:57:32.756Z"
  },
  "md": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.md",
    "last_verified": "2025-09-16T19:57:32.756Z"
  },
  "media": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.media",
    "last_verified": "2025-09-16T19:57:35.133Z"
  },
  "me": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.me",
    "last_verified": "2025-09-16T19:57:35.137Z"
  },
  "melbourne": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.melbourne",
    "last_verified": "2025-09-16T19:57:35.156Z"
  },
  "men": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.men",
    "last_verified": "2025-09-16T19:57:37.372Z"
  },
  "merckmsd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.merckmsd",
    "last_verified": "2025-09-16T19:57:37.377Z"
  },
  "memorial": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.memorial",
    "last_verified": "2025-09-16T19:57:37.381Z"
  },
  "menu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.menu",
    "last_verified": "2025-09-16T19:57:37.381Z"
  },
  "mg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mg",
    "last_verified": "2025-09-16T19:57:39.696Z"
  },
  "miami": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.miami",
    "last_verified": "2025-09-16T19:57:39.697Z"
  },
  "mk": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.marnet.mk",
    "last_verified": "2025-09-16T19:57:41.908Z"
  },
  "mini": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mini",
    "last_verified": "2025-09-16T19:57:41.909Z"
  },
  "mit": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mit",
    "last_verified": "2025-09-16T19:57:41.909Z"
  },
  "mitsubishi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:57:41.914Z"
  },
  "mls": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mls",
    "last_verified": "2025-09-16T19:57:44.137Z"
  },
  "mma": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mma",
    "last_verified": "2025-09-16T19:57:44.138Z"
  },
  "ml": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ml",
    "last_verified": "2025-09-16T19:57:44.138Z"
  },
  "mm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.gov.mm",
    "last_verified": "2025-09-16T19:57:44.138Z"
  },
  "moda": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.moda",
    "last_verified": "2025-09-16T19:57:46.397Z"
  },
  "mo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.monic.mo",
    "last_verified": "2025-09-16T19:57:46.398Z"
  },
  "mobile": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mobile",
    "last_verified": "2025-09-16T19:57:46.398Z"
  },
  "mn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mn",
    "last_verified": "2025-09-16T19:57:46.398Z"
  },
  "moe": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.moe",
    "last_verified": "2025-09-16T19:57:48.607Z"
  },
  "mom": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mom",
    "last_verified": "2025-09-16T19:57:48.608Z"
  },
  "money": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.money",
    "last_verified": "2025-09-16T19:57:48.616Z"
  },
  "monash": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.monash",
    "last_verified": "2025-09-16T19:57:48.616Z"
  },
  "mormon": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mormon",
    "last_verified": "2025-09-16T19:57:50.939Z"
  },
  "moto": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.moto",
    "last_verified": "2025-09-16T19:57:50.939Z"
  },
  "monster": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.monster",
    "last_verified": "2025-09-16T19:57:50.940Z"
  },
  "mortgage": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mortgage",
    "last_verified": "2025-09-16T19:57:50.940Z"
  },
  "moscow": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.moscow",
    "last_verified": "2025-09-16T19:57:50.941Z"
  },
  "mq": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.mediaserv.net",
    "last_verified": "2025-09-16T19:57:53.204Z"
  },
  "movie": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.movie",
    "last_verified": "2025-09-16T19:57:53.204Z"
  },
  "motorcycles": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.motorcycles",
    "last_verified": "2025-09-16T19:57:53.205Z"
  },
  "ms": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ms",
    "last_verified": "2025-09-16T19:57:55.415Z"
  },
  "msd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.msd",
    "last_verified": "2025-09-16T19:57:55.416Z"
  },
  "mr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mr",
    "last_verified": "2025-09-16T19:57:55.419Z"
  },
  "mu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tld.mu",
    "last_verified": "2025-09-16T19:57:57.664Z"
  },
  "music": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.music",
    "last_verified": "2025-09-16T19:57:57.665Z"
  },
  "mtr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mtr",
    "last_verified": "2025-09-16T19:57:57.665Z"
  },
  "museum": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.museum",
    "last_verified": "2025-09-16T19:57:57.665Z"
  },
  "mw": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mw",
    "last_verified": "2025-09-16T19:58:00.003Z"
  },
  "mz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mz",
    "last_verified": "2025-09-16T19:58:00.003Z"
  },
  "my": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.mynic.my",
    "last_verified": "2025-09-16T19:58:00.006Z"
  },
  "mx": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.mx",
    "last_verified": "2025-09-16T19:58:00.006Z"
  },
  "name": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.name",
    "last_verified": "2025-09-16T19:58:02.234Z"
  },
  "nagoya": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nagoya",
    "last_verified": "2025-09-16T19:58:02.234Z"
  },
  "nab": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nab",
    "last_verified": "2025-09-16T19:58:02.234Z"
  },
  "navy": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.navy",
    "last_verified": "2025-09-16T19:58:02.236Z"
  },
  "nc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nc",
    "last_verified": "2025-09-16T19:58:04.486Z"
  },
  "nec": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nec",
    "last_verified": "2025-09-16T19:58:04.486Z"
  },
  "netbank": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.netbank",
    "last_verified": "2025-09-16T19:58:04.515Z"
  },
  "net": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.verisign-grs.com",
    "last_verified": "2025-09-16T19:58:04.613Z"
  },
  "network": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.network",
    "last_verified": "2025-09-16T19:58:07.015Z"
  },
  "news": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.news",
    "last_verified": "2025-09-16T19:58:07.017Z"
  },
  "next": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.next",
    "last_verified": "2025-09-16T19:58:09.235Z"
  },
  "nf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nf",
    "last_verified": "2025-09-16T19:58:09.235Z"
  },
  "nextdirect": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nextdirect",
    "last_verified": "2025-09-16T19:58:09.236Z"
  },
  "ng": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.net.ng",
    "last_verified": "2025-09-16T19:58:11.445Z"
  },
  "nhk": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nhk",
    "last_verified": "2025-09-16T19:58:11.454Z"
  },
  "ngo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ngo",
    "last_verified": "2025-09-16T19:58:11.456Z"
  },
  "nico": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nico",
    "last_verified": "2025-09-16T19:58:11.456Z"
  },
  "ninja": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ninja",
    "last_verified": "2025-09-16T19:58:13.771Z"
  },
  "nikon": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nikon",
    "last_verified": "2025-09-16T19:58:13.772Z"
  },
  "nissan": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:58:13.772Z"
  },
  "nissay": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nissay",
    "last_verified": "2025-09-16T19:58:13.772Z"
  },
  "nl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.domain-registry.nl",
    "last_verified": "2025-09-16T19:58:15.979Z"
  },
  "no": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.norid.no",
    "last_verified": "2025-09-16T19:58:15.981Z"
  },
  "norton": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.norton",
    "last_verified": "2025-09-16T19:58:15.988Z"
  },
  "nokia": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nokia",
    "last_verified": "2025-09-16T19:58:15.988Z"
  },
  "nowtv": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nowtv",
    "last_verified": "2025-09-16T19:58:18.195Z"
  },
  "nra": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nra",
    "last_verified": "2025-09-16T19:58:18.208Z"
  },
  "ntt": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ntt",
    "last_verified": "2025-09-16T19:58:20.481Z"
  },
  "nrw": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nrw",
    "last_verified": "2025-09-16T19:58:20.481Z"
  },
  "nu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.iis.nu",
    "last_verified": "2025-09-16T19:58:20.481Z"
  },
  "nz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.irs.net.nz",
    "last_verified": "2025-09-16T19:58:20.517Z"
  },
  "nyc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.nyc",
    "last_verified": "2025-09-16T19:58:20.518Z"
  },
  "observer": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.observer",
    "last_verified": "2025-09-16T19:58:22.760Z"
  },
  "olayan": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.olayan",
    "last_verified": "2025-09-16T19:58:22.761Z"
  },
  "okinawa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.okinawa",
    "last_verified": "2025-09-16T19:58:22.762Z"
  },
  "obi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.obi",
    "last_verified": "2025-09-16T19:58:22.762Z"
  },
  "olayangroup": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.olayangroup",
    "last_verified": "2025-09-16T19:58:24.979Z"
  },
  "ollo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ollo",
    "last_verified": "2025-09-16T19:58:24.983Z"
  },
  "one": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.one",
    "last_verified": "2025-09-16T19:58:24.984Z"
  },
  "om": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.om",
    "last_verified": "2025-09-16T19:58:24.994Z"
  },
  "ong": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ong",
    "last_verified": "2025-09-16T19:58:27.310Z"
  },
  "ooo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ooo",
    "last_verified": "2025-09-16T19:58:27.310Z"
  },
  "onl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.onl",
    "last_verified": "2025-09-16T19:58:27.310Z"
  },
  "online": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.online",
    "last_verified": "2025-09-16T19:58:27.311Z"
  },
  "open": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.open",
    "last_verified": "2025-09-16T19:58:27.312Z"
  },
  "org": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.publicinterestregistry.org",
    "last_verified": "2025-09-16T19:58:29.531Z"
  },
  "oracle": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.oracle",
    "last_verified": "2025-09-16T19:58:29.532Z"
  },
  "orange": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.orange",
    "last_verified": "2025-09-16T19:58:29.532Z"
  },
  "origins": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.origins",
    "last_verified": "2025-09-16T19:58:29.532Z"
  },
  "ovh": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ovh",
    "last_verified": "2025-09-16T19:58:31.785Z"
  },
  "ott": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ott",
    "last_verified": "2025-09-16T19:58:31.787Z"
  },
  "osaka": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.osaka",
    "last_verified": "2025-09-16T19:58:31.788Z"
  },
  "otsuka": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.otsuka",
    "last_verified": "2025-09-16T19:58:31.792Z"
  },
  "panasonic": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:58:34.089Z"
  },
  "partners": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.partners",
    "last_verified": "2025-09-16T19:58:34.090Z"
  },
  "paris": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.paris",
    "last_verified": "2025-09-16T19:58:34.090Z"
  },
  "parts": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.parts",
    "last_verified": "2025-09-16T19:58:36.298Z"
  },
  "party": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.party",
    "last_verified": "2025-09-16T19:58:36.299Z"
  },
  "pccw": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pccw",
    "last_verified": "2025-09-16T19:58:36.303Z"
  },
  "pe": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "kero.yachay.pe",
    "last_verified": "2025-09-16T19:58:36.304Z"
  },
  "pf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.pf",
    "last_verified": "2025-09-16T19:58:38.624Z"
  },
  "pg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pg",
    "last_verified": "2025-09-16T19:58:38.625Z"
  },
  "phone": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.phone",
    "last_verified": "2025-09-16T19:58:40.918Z"
  },
  "philips": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.philips",
    "last_verified": "2025-09-16T19:58:40.919Z"
  },
  "photo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.photo",
    "last_verified": "2025-09-16T19:58:40.919Z"
  },
  "photos": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.photos",
    "last_verified": "2025-09-16T19:58:43.124Z"
  },
  "photography": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.photography",
    "last_verified": "2025-09-16T19:58:43.127Z"
  },
  "physio": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.physio",
    "last_verified": "2025-09-16T19:58:43.134Z"
  },
  "pics": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pics",
    "last_verified": "2025-09-16T19:58:43.135Z"
  },
  "pictet": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pictet",
    "last_verified": "2025-09-16T19:58:43.136Z"
  },
  "ping": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ping",
    "last_verified": "2025-09-16T19:58:45.397Z"
  },
  "pid": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.click",
    "last_verified": "2025-09-16T19:58:45.404Z"
  },
  "pictures": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pictures",
    "last_verified": "2025-09-16T19:58:45.406Z"
  },
  "pk": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.pknic.net.pk",
    "last_verified": "2025-09-16T19:58:47.655Z"
  },
  "pl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dns.pl",
    "last_verified": "2025-09-16T19:58:47.728Z"
  },
  "pizza": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pizza",
    "last_verified": "2025-09-16T19:58:47.728Z"
  },
  "place": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.place",
    "last_verified": "2025-09-16T19:58:47.729Z"
  },
  "playstation": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.playstation",
    "last_verified": "2025-09-16T19:58:49.935Z"
  },
  "plus": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.plus",
    "last_verified": "2025-09-16T19:58:49.966Z"
  },
  "plumbing": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.plumbing",
    "last_verified": "2025-09-16T19:58:49.966Z"
  },
  "pm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pm",
    "last_verified": "2025-09-16T19:58:49.967Z"
  },
  "pohl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pohl",
    "last_verified": "2025-09-16T19:58:52.227Z"
  },
  "politie": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.politie",
    "last_verified": "2025-09-16T19:58:52.227Z"
  },
  "pnc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pnc",
    "last_verified": "2025-09-16T19:58:52.227Z"
  },
  "pr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.afilias-srs.net",
    "last_verified": "2025-09-16T19:58:54.636Z"
  },
  "post": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.post",
    "last_verified": "2025-09-16T19:58:54.636Z"
  },
  "press": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.press",
    "last_verified": "2025-09-16T19:58:54.637Z"
  },
  "porn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.porn",
    "last_verified": "2025-09-16T19:58:54.637Z"
  },
  "productions": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.productions",
    "last_verified": "2025-09-16T19:58:56.856Z"
  },
  "progressive": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.progressive",
    "last_verified": "2025-09-16T19:58:59.096Z"
  },
  "protection": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.protection",
    "last_verified": "2025-09-16T19:58:59.098Z"
  },
  "properties": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.properties",
    "last_verified": "2025-09-16T19:58:59.099Z"
  },
  "property": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:58:59.099Z"
  },
  "pt": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dns.pt",
    "last_verified": "2025-09-16T19:59:01.416Z"
  },
  "pub": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pub",
    "last_verified": "2025-09-16T19:59:01.416Z"
  },
  "pwc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pwc",
    "last_verified": "2025-09-16T19:59:03.624Z"
  },
  "pw": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.pw",
    "last_verified": "2025-09-16T19:59:03.625Z"
  },
  "qa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.qa",
    "last_verified": "2025-09-16T19:59:03.629Z"
  },
  "qpon": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.qpon",
    "last_verified": "2025-09-16T19:59:03.639Z"
  },
  "quebec": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.quebec",
    "last_verified": "2025-09-16T19:59:05.896Z"
  },
  "racing": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.racing",
    "last_verified": "2025-09-16T19:59:05.897Z"
  },
  "quest": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.quest",
    "last_verified": "2025-09-16T19:59:05.897Z"
  },
  "radio": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.radio",
    "last_verified": "2025-09-16T19:59:05.904Z"
  },
  "re": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.re",
    "last_verified": "2025-09-16T19:59:05.906Z"
  },
  "realty": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.realty",
    "last_verified": "2025-09-16T19:59:08.237Z"
  },
  "recipes": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.recipes",
    "last_verified": "2025-09-16T19:59:08.238Z"
  },
  "redumbrella": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.redumbrella",
    "last_verified": "2025-09-16T19:59:10.552Z"
  },
  "reisen": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.reisen",
    "last_verified": "2025-09-16T19:59:10.553Z"
  },
  "rehab": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rehab",
    "last_verified": "2025-09-16T19:59:10.553Z"
  },
  "reise": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.reise",
    "last_verified": "2025-09-16T19:59:10.570Z"
  },
  "rent": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rent",
    "last_verified": "2025-09-16T19:59:12.785Z"
  },
  "reliance": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.reliance",
    "last_verified": "2025-09-16T19:59:12.787Z"
  },
  "rentals": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rentals",
    "last_verified": "2025-09-16T19:59:12.787Z"
  },
  "reit": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.reit",
    "last_verified": "2025-09-16T19:59:12.788Z"
  },
  "ren": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ren",
    "last_verified": "2025-09-16T19:59:12.788Z"
  },
  "repair": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.repair",
    "last_verified": "2025-09-16T19:59:15.104Z"
  },
  "restaurant": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.restaurant",
    "last_verified": "2025-09-16T19:59:15.104Z"
  },
  "republican": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.republican",
    "last_verified": "2025-09-16T19:59:15.105Z"
  },
  "report": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.report",
    "last_verified": "2025-09-16T19:59:15.105Z"
  },
  "rest": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rest",
    "last_verified": "2025-09-16T19:59:15.105Z"
  },
  "review": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.review",
    "last_verified": "2025-09-16T19:59:17.321Z"
  },
  "rich": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rich",
    "last_verified": "2025-09-16T19:59:17.330Z"
  },
  "reviews": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.reviews",
    "last_verified": "2025-09-16T19:59:17.330Z"
  },
  "richardli": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.richardli",
    "last_verified": "2025-09-16T19:59:17.330Z"
  },
  "rexroth": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rexroth",
    "last_verified": "2025-09-16T19:59:17.331Z"
  },
  "ril": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ril",
    "last_verified": "2025-09-16T19:59:19.558Z"
  },
  "rip": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rip",
    "last_verified": "2025-09-16T19:59:19.559Z"
  },
  "ricoh": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ricoh",
    "last_verified": "2025-09-16T19:59:19.559Z"
  },
  "ro": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.rotld.ro",
    "last_verified": "2025-09-16T19:59:19.559Z"
  },
  "rocks": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rocks",
    "last_verified": "2025-09-16T19:59:21.852Z"
  },
  "rogers": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rogers",
    "last_verified": "2025-09-16T19:59:21.853Z"
  },
  "rodeo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rodeo",
    "last_verified": "2025-09-16T19:59:21.853Z"
  },
  "rs": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.rnids.rs",
    "last_verified": "2025-09-16T19:59:21.854Z"
  },
  "ruhr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ruhr",
    "last_verified": "2025-09-16T19:59:24.069Z"
  },
  "run": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.run",
    "last_verified": "2025-09-16T19:59:24.070Z"
  },
  "ru": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tcinet.ru",
    "last_verified": "2025-09-16T19:59:24.070Z"
  },
  "rugby": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rugby",
    "last_verified": "2025-09-16T19:59:24.070Z"
  },
  "rwe": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rwe",
    "last_verified": "2025-09-16T19:59:26.382Z"
  },
  "sa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.net.sa",
    "last_verified": "2025-09-16T19:59:26.385Z"
  },
  "rw": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ricta.org.rw",
    "last_verified": "2025-09-16T19:59:26.386Z"
  },
  "ryukyu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ryukyu",
    "last_verified": "2025-09-16T19:59:26.386Z"
  },
  "saarland": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.saarland",
    "last_verified": "2025-09-16T19:59:26.390Z"
  },
  "sakura": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sakura",
    "last_verified": "2025-09-16T19:59:28.712Z"
  },
  "salon": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.salon",
    "last_verified": "2025-09-16T19:59:28.713Z"
  },
  "sale": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sale",
    "last_verified": "2025-09-16T19:59:28.713Z"
  },
  "safety": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.safety",
    "last_verified": "2025-09-16T19:59:28.715Z"
  },
  "samsclub": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.samsclub",
    "last_verified": "2025-09-16T19:59:30.925Z"
  },
  "samsung": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.samsung",
    "last_verified": "2025-09-16T19:59:30.926Z"
  },
  "sandvik": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sandvik",
    "last_verified": "2025-09-16T19:59:30.934Z"
  },
  "sanofi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sanofi",
    "last_verified": "2025-09-16T19:59:30.935Z"
  },
  "sandvikcoromant": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sandvikcoromant",
    "last_verified": "2025-09-16T19:59:30.937Z"
  },
  "sarl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sarl",
    "last_verified": "2025-09-16T19:59:33.206Z"
  },
  "sap": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sap",
    "last_verified": "2025-09-16T19:59:33.207Z"
  },
  "saxo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.saxo",
    "last_verified": "2025-09-16T19:59:33.208Z"
  },
  "sb": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.net.sb",
    "last_verified": "2025-09-16T19:59:35.490Z"
  },
  "sbi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sbi",
    "last_verified": "2025-09-16T19:59:35.532Z"
  },
  "sbs": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sbs",
    "last_verified": "2025-09-16T19:59:35.532Z"
  },
  "sc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sc",
    "last_verified": "2025-09-16T19:59:35.533Z"
  },
  "scb": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.scb",
    "last_verified": "2025-09-16T19:59:35.533Z"
  },
  "schaeffler": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.afilias-srs.net",
    "last_verified": "2025-09-16T19:59:37.740Z"
  },
  "scholarships": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.scholarships",
    "last_verified": "2025-09-16T19:59:37.751Z"
  },
  "school": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.school",
    "last_verified": "2025-09-16T19:59:37.751Z"
  },
  "schmidt": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.schmidt",
    "last_verified": "2025-09-16T19:59:37.751Z"
  },
  "schule": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.schule",
    "last_verified": "2025-09-16T19:59:37.753Z"
  },
  "schwarz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.schwarz",
    "last_verified": "2025-09-16T19:59:40.007Z"
  },
  "scot": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.scot",
    "last_verified": "2025-09-16T19:59:40.011Z"
  },
  "sd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sd",
    "last_verified": "2025-09-16T19:59:40.015Z"
  },
  "se": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.iis.se",
    "last_verified": "2025-09-16T19:59:40.015Z"
  },
  "science": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.science",
    "last_verified": "2025-09-16T19:59:40.016Z"
  },
  "seek": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.seek",
    "last_verified": "2025-09-16T19:59:42.384Z"
  },
  "security": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.security",
    "last_verified": "2025-09-16T19:59:42.384Z"
  },
  "seat": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.seat",
    "last_verified": "2025-09-16T19:59:42.385Z"
  },
  "services": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.services",
    "last_verified": "2025-09-16T19:59:44.606Z"
  },
  "sew": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sew",
    "last_verified": "2025-09-16T19:59:44.607Z"
  },
  "seven": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.seven",
    "last_verified": "2025-09-16T19:59:44.607Z"
  },
  "sener": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.rwe",
    "last_verified": "2025-09-16T19:59:44.608Z"
  },
  "select": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.select",
    "last_verified": "2025-09-16T19:59:44.609Z"
  },
  "sg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.sgnic.sg",
    "last_verified": "2025-09-16T19:59:46.855Z"
  },
  "sfr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sfr",
    "last_verified": "2025-09-16T19:59:46.856Z"
  },
  "sexy": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T19:59:46.856Z"
  },
  "sh": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sh",
    "last_verified": "2025-09-16T19:59:46.857Z"
  },
  "sex": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sex",
    "last_verified": "2025-09-16T19:59:46.858Z"
  },
  "sharp": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T19:59:49.159Z"
  },
  "shangrila": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.shangrila",
    "last_verified": "2025-09-16T19:59:49.160Z"
  },
  "shopping": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.shopping",
    "last_verified": "2025-09-16T19:59:51.363Z"
  },
  "shop": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.shop",
    "last_verified": "2025-09-16T19:59:51.363Z"
  },
  "shouji": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.teleinfo.cn",
    "last_verified": "2025-09-16T19:59:51.370Z"
  },
  "shoes": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.shoes",
    "last_verified": "2025-09-16T19:59:51.370Z"
  },
  "show": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.show",
    "last_verified": "2025-09-16T19:59:51.371Z"
  },
  "singles": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.singles",
    "last_verified": "2025-09-16T19:59:53.603Z"
  },
  "si": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.register.si",
    "last_verified": "2025-09-16T19:59:53.603Z"
  },
  "sina": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sina",
    "last_verified": "2025-09-16T19:59:53.604Z"
  },
  "site": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.site",
    "last_verified": "2025-09-16T19:59:53.604Z"
  },
  "sk": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.sk-nic.sk",
    "last_verified": "2025-09-16T19:59:55.839Z"
  },
  "skin": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.skin",
    "last_verified": "2025-09-16T19:59:55.841Z"
  },
  "sling": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sling",
    "last_verified": "2025-09-16T19:59:58.151Z"
  },
  "sm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sm",
    "last_verified": "2025-09-16T19:59:58.156Z"
  },
  "smart": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.smart",
    "last_verified": "2025-09-16T19:59:58.156Z"
  },
  "so": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.so",
    "last_verified": "2025-09-16T20:00:00.436Z"
  },
  "sn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sn",
    "last_verified": "2025-09-16T20:00:00.436Z"
  },
  "sncf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sncf",
    "last_verified": "2025-09-16T20:00:00.438Z"
  },
  "soccer": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.soccer",
    "last_verified": "2025-09-16T20:00:00.439Z"
  },
  "softbank": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.softbank",
    "last_verified": "2025-09-16T20:00:02.667Z"
  },
  "social": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.social",
    "last_verified": "2025-09-16T20:00:02.668Z"
  },
  "software": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.software",
    "last_verified": "2025-09-16T20:00:02.668Z"
  },
  "solar": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.solar",
    "last_verified": "2025-09-16T20:00:02.707Z"
  },
  "song": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.song",
    "last_verified": "2025-09-16T20:00:04.919Z"
  },
  "solutions": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.solutions",
    "last_verified": "2025-09-16T20:00:04.920Z"
  },
  "spa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.spa",
    "last_verified": "2025-09-16T20:00:04.928Z"
  },
  "sony": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sony",
    "last_verified": "2025-09-16T20:00:04.929Z"
  },
  "sr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.sr",
    "last_verified": "2025-09-16T20:00:07.216Z"
  },
  "space": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.space",
    "last_verified": "2025-09-16T20:00:07.216Z"
  },
  "sport": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sport",
    "last_verified": "2025-09-16T20:00:07.217Z"
  },
  "srl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.srl",
    "last_verified": "2025-09-16T20:00:07.226Z"
  },
  "ss": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ss",
    "last_verified": "2025-09-16T20:00:09.488Z"
  },
  "star": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.star",
    "last_verified": "2025-09-16T20:00:09.488Z"
  },
  "stada": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.stada",
    "last_verified": "2025-09-16T20:00:09.489Z"
  },
  "st": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.st",
    "last_verified": "2025-09-16T20:00:09.489Z"
  },
  "statebank": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.statebank",
    "last_verified": "2025-09-16T20:00:11.703Z"
  },
  "stcgroup": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.stcgroup",
    "last_verified": "2025-09-16T20:00:11.707Z"
  },
  "stc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.stc",
    "last_verified": "2025-09-16T20:00:11.707Z"
  },
  "stockholm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.stockholm",
    "last_verified": "2025-09-16T20:00:11.719Z"
  },
  "stream": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.stream",
    "last_verified": "2025-09-16T20:00:14.045Z"
  },
  "study": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.study",
    "last_verified": "2025-09-16T20:00:14.048Z"
  },
  "storage": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.storage",
    "last_verified": "2025-09-16T20:00:14.055Z"
  },
  "studio": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.studio",
    "last_verified": "2025-09-16T20:00:14.056Z"
  },
  "store": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.store",
    "last_verified": "2025-09-16T20:00:14.056Z"
  },
  "sucks": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sucks",
    "last_verified": "2025-09-16T20:00:16.317Z"
  },
  "style": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.style",
    "last_verified": "2025-09-16T20:00:16.317Z"
  },
  "supply": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.supply",
    "last_verified": "2025-09-16T20:00:16.317Z"
  },
  "supplies": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.supplies",
    "last_verified": "2025-09-16T20:00:16.317Z"
  },
  "su": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tcinet.ru",
    "last_verified": "2025-09-16T20:00:16.317Z"
  },
  "surgery": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.surgery",
    "last_verified": "2025-09-16T20:00:18.527Z"
  },
  "support": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.support",
    "last_verified": "2025-09-16T20:00:18.528Z"
  },
  "suzuki": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.suzuki",
    "last_verified": "2025-09-16T20:00:18.530Z"
  },
  "surf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.surf",
    "last_verified": "2025-09-16T20:00:18.531Z"
  },
  "sx": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.sx",
    "last_verified": "2025-09-16T20:00:20.829Z"
  },
  "swiss": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.swiss",
    "last_verified": "2025-09-16T20:00:20.830Z"
  },
  "sydney": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.sydney",
    "last_verified": "2025-09-16T20:00:20.832Z"
  },
  "sy": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tld.sy",
    "last_verified": "2025-09-16T20:00:20.833Z"
  },
  "tab": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tab",
    "last_verified": "2025-09-16T20:00:23.088Z"
  },
  "systems": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.systems",
    "last_verified": "2025-09-16T20:00:23.089Z"
  },
  "taipei": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.taipei",
    "last_verified": "2025-09-16T20:00:23.089Z"
  },
  "taobao": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.taobao",
    "last_verified": "2025-09-16T20:00:25.295Z"
  },
  "tatamotors": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tatamotors",
    "last_verified": "2025-09-16T20:00:25.295Z"
  },
  "tatar": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tatar",
    "last_verified": "2025-09-16T20:00:25.298Z"
  },
  "tattoo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tattoo",
    "last_verified": "2025-09-16T20:00:25.298Z"
  },
  "tax": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tax",
    "last_verified": "2025-09-16T20:00:27.585Z"
  },
  "td": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.td",
    "last_verified": "2025-09-16T20:00:27.586Z"
  },
  "tc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tc",
    "last_verified": "2025-09-16T20:00:27.586Z"
  },
  "taxi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.taxi",
    "last_verified": "2025-09-16T20:00:27.587Z"
  },
  "tel": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tel",
    "last_verified": "2025-09-16T20:00:29.955Z"
  },
  "team": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.team",
    "last_verified": "2025-09-16T20:00:29.956Z"
  },
  "technology": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.technology",
    "last_verified": "2025-09-16T20:00:29.956Z"
  },
  "tdk": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tdk",
    "last_verified": "2025-09-16T20:00:29.957Z"
  },
  "tech": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tech",
    "last_verified": "2025-09-16T20:00:29.957Z"
  },
  "teva": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.teva",
    "last_verified": "2025-09-16T20:00:32.171Z"
  },
  "tf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tf",
    "last_verified": "2025-09-16T20:00:32.174Z"
  },
  "tg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tg",
    "last_verified": "2025-09-16T20:00:32.175Z"
  },
  "tennis": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tennis",
    "last_verified": "2025-09-16T20:00:32.177Z"
  },
  "temasek": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.temasek",
    "last_verified": "2025-09-16T20:00:32.177Z"
  },
  "th": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.thnic.co.th",
    "last_verified": "2025-09-16T20:00:34.474Z"
  },
  "tiaa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tiaa",
    "last_verified": "2025-09-16T20:00:34.757Z"
  },
  "thd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.thd",
    "last_verified": "2025-09-16T20:00:34.763Z"
  },
  "theatre": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.theatre",
    "last_verified": "2025-09-16T20:00:34.768Z"
  },
  "theater": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.theater",
    "last_verified": "2025-09-16T20:00:34.769Z"
  },
  "tirol": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tirol",
    "last_verified": "2025-09-16T20:00:37.024Z"
  },
  "tires": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tires",
    "last_verified": "2025-09-16T20:00:37.024Z"
  },
  "tickets": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tickets",
    "last_verified": "2025-09-16T20:00:37.024Z"
  },
  "tienda": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tienda",
    "last_verified": "2025-09-16T20:00:37.025Z"
  },
  "tips": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tips",
    "last_verified": "2025-09-16T20:00:37.025Z"
  },
  "tk": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dot.tk",
    "last_verified": "2025-09-16T20:00:39.238Z"
  },
  "to": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tonicregistry.to",
    "last_verified": "2025-09-16T20:00:41.478Z"
  },
  "tn": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ati.tn",
    "last_verified": "2025-09-16T20:00:41.479Z"
  },
  "tl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tl",
    "last_verified": "2025-09-16T20:00:41.479Z"
  },
  "tm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tm",
    "last_verified": "2025-09-16T20:00:41.481Z"
  },
  "tmall": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tmall",
    "last_verified": "2025-09-16T20:00:41.482Z"
  },
  "toray": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.toray",
    "last_verified": "2025-09-16T20:00:43.804Z"
  },
  "top": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.top",
    "last_verified": "2025-09-16T20:00:43.804Z"
  },
  "tools": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tools",
    "last_verified": "2025-09-16T20:00:43.804Z"
  },
  "tokyo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tokyo",
    "last_verified": "2025-09-16T20:00:43.805Z"
  },
  "today": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.today",
    "last_verified": "2025-09-16T20:00:43.805Z"
  },
  "total": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.total",
    "last_verified": "2025-09-16T20:00:46.116Z"
  },
  "toshiba": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.toshiba",
    "last_verified": "2025-09-16T20:00:46.124Z"
  },
  "tours": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tours",
    "last_verified": "2025-09-16T20:00:46.125Z"
  },
  "town": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.town",
    "last_verified": "2025-09-16T20:00:46.126Z"
  },
  "toyota": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.toyota",
    "last_verified": "2025-09-16T20:00:46.126Z"
  },
  "tr": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.trabis.gov.tr",
    "last_verified": "2025-09-16T20:00:48.336Z"
  },
  "toys": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.toys",
    "last_verified": "2025-09-16T20:00:48.337Z"
  },
  "trade": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.trade",
    "last_verified": "2025-09-16T20:00:48.342Z"
  },
  "training": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.training",
    "last_verified": "2025-09-16T20:00:48.346Z"
  },
  "trading": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.trading",
    "last_verified": "2025-09-16T20:00:48.347Z"
  },
  "travelersinsurance": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.travelersinsurance",
    "last_verified": "2025-09-16T20:00:50.663Z"
  },
  "trust": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T20:00:50.663Z"
  },
  "travel": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.travel",
    "last_verified": "2025-09-16T20:00:50.663Z"
  },
  "travelers": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.travelers",
    "last_verified": "2025-09-16T20:00:50.663Z"
  },
  "trv": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.trv",
    "last_verified": "2025-09-16T20:00:50.663Z"
  },
  "tube": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tube",
    "last_verified": "2025-09-16T20:00:52.871Z"
  },
  "tui": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tui",
    "last_verified": "2025-09-16T20:00:52.876Z"
  },
  "tvs": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tvs",
    "last_verified": "2025-09-16T20:00:55.114Z"
  },
  "tv": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.tv",
    "last_verified": "2025-09-16T20:00:55.115Z"
  },
  "tw": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.twnic.net.tw",
    "last_verified": "2025-09-16T20:00:55.116Z"
  },
  "ua": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ua",
    "last_verified": "2025-09-16T20:00:55.117Z"
  },
  "tz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tznic.or.tz",
    "last_verified": "2025-09-16T20:00:55.117Z"
  },
  "ubs": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ubs",
    "last_verified": "2025-09-16T20:00:57.341Z"
  },
  "uk": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.uk",
    "last_verified": "2025-09-16T20:00:57.375Z"
  },
  "ug": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.co.ug",
    "last_verified": "2025-09-16T20:00:57.375Z"
  },
  "ubank": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ubank",
    "last_verified": "2025-09-16T20:00:57.375Z"
  },
  "unicom": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.unicom",
    "last_verified": "2025-09-16T20:00:57.375Z"
  },
  "us": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.us",
    "last_verified": "2025-09-16T20:00:59.605Z"
  },
  "university": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.university",
    "last_verified": "2025-09-16T20:00:59.606Z"
  },
  "uno": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.uno",
    "last_verified": "2025-09-16T20:00:59.606Z"
  },
  "ups": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ups",
    "last_verified": "2025-09-16T20:00:59.607Z"
  },
  "vana": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tucowsregistry.net",
    "last_verified": "2025-09-16T20:01:01.914Z"
  },
  "uz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.cctld.uz",
    "last_verified": "2025-09-16T20:01:01.914Z"
  },
  "vacations": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vacations",
    "last_verified": "2025-09-16T20:01:01.915Z"
  },
  "uy": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.org.uy",
    "last_verified": "2025-09-16T20:01:01.916Z"
  },
  "vanguard": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vanguard",
    "last_verified": "2025-09-16T20:01:04.130Z"
  },
  "ventures": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ventures",
    "last_verified": "2025-09-16T20:01:04.131Z"
  },
  "ve": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ve",
    "last_verified": "2025-09-16T20:01:04.132Z"
  },
  "vc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.identitydigital.services",
    "last_verified": "2025-09-16T20:01:04.132Z"
  },
  "vegas": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vegas",
    "last_verified": "2025-09-16T20:01:04.135Z"
  },
  "versicherung": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.versicherung",
    "last_verified": "2025-09-16T20:01:06.346Z"
  },
  "verisign": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.verisign",
    "last_verified": "2025-09-16T20:01:06.352Z"
  },
  "vet": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vet",
    "last_verified": "2025-09-16T20:01:06.352Z"
  },
  "vg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vg",
    "last_verified": "2025-09-16T20:01:06.354Z"
  },
  "vi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "virgil.nic.vi",
    "last_verified": "2025-09-16T20:01:06.361Z"
  },
  "villas": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.villas",
    "last_verified": "2025-09-16T20:01:08.670Z"
  },
  "video": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.video",
    "last_verified": "2025-09-16T20:01:08.670Z"
  },
  "vig": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vig",
    "last_verified": "2025-09-16T20:01:08.671Z"
  },
  "viajes": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.viajes",
    "last_verified": "2025-09-16T20:01:08.671Z"
  },
  "viking": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.viking",
    "last_verified": "2025-09-16T20:01:08.671Z"
  },
  "vip": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vip",
    "last_verified": "2025-09-16T20:01:10.876Z"
  },
  "vin": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vin",
    "last_verified": "2025-09-16T20:01:10.876Z"
  },
  "vision": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vision",
    "last_verified": "2025-09-16T20:01:10.881Z"
  },
  "visa": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.visa",
    "last_verified": "2025-09-16T20:01:10.883Z"
  },
  "viva": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.viva",
    "last_verified": "2025-09-16T20:01:13.096Z"
  },
  "vodka": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vodka",
    "last_verified": "2025-09-16T20:01:13.102Z"
  },
  "volvo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.volvo",
    "last_verified": "2025-09-16T20:01:15.449Z"
  },
  "voto": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.voto",
    "last_verified": "2025-09-16T20:01:15.770Z"
  },
  "voting": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.voting",
    "last_verified": "2025-09-16T20:01:15.771Z"
  },
  "voyage": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.voyage",
    "last_verified": "2025-09-16T20:01:15.771Z"
  },
  "vote": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.vote",
    "last_verified": "2025-09-16T20:01:15.771Z"
  },
  "walter": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.walter",
    "last_verified": "2025-09-16T20:01:17.996Z"
  },
  "walmart": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.walmart",
    "last_verified": "2025-09-16T20:01:17.997Z"
  },
  "wang": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gtld.knet.cn",
    "last_verified": "2025-09-16T20:01:17.997Z"
  },
  "vu": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dnrs.vu",
    "last_verified": "2025-09-16T20:01:17.998Z"
  },
  "watch": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.watch",
    "last_verified": "2025-09-16T20:01:20.207Z"
  },
  "weber": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.weber",
    "last_verified": "2025-09-16T20:01:22.499Z"
  },
  "wedding": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.wedding",
    "last_verified": "2025-09-16T20:01:22.499Z"
  },
  "webcam": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.webcam",
    "last_verified": "2025-09-16T20:01:22.499Z"
  },
  "website": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.website",
    "last_verified": "2025-09-16T20:01:22.499Z"
  },
  "weir": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.weir",
    "last_verified": "2025-09-16T20:01:24.703Z"
  },
  "weibo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.weibo",
    "last_verified": "2025-09-16T20:01:24.704Z"
  },
  "whoswho": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.whoswho",
    "last_verified": "2025-09-16T20:01:24.713Z"
  },
  "wf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.wf",
    "last_verified": "2025-09-16T20:01:24.714Z"
  },
  "wien": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.wien",
    "last_verified": "2025-09-16T20:01:25.100Z"
  },
  "wiki": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.wiki",
    "last_verified": "2025-09-16T20:01:27.312Z"
  },
  "win": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.win",
    "last_verified": "2025-09-16T20:01:27.338Z"
  },
  "wine": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.wine",
    "last_verified": "2025-09-16T20:01:27.339Z"
  },
  "work": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.work",
    "last_verified": "2025-09-16T20:01:29.638Z"
  },
  "wme": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.wme",
    "last_verified": "2025-09-16T20:01:29.638Z"
  },
  "wolterskluwer": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.wolterskluwer",
    "last_verified": "2025-09-16T20:01:29.639Z"
  },
  "woodside": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.woodside",
    "last_verified": "2025-09-16T20:01:29.640Z"
  },
  "world": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.world",
    "last_verified": "2025-09-16T20:01:31.848Z"
  },
  "wtc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.wtc",
    "last_verified": "2025-09-16T20:01:31.850Z"
  },
  "works": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.works",
    "last_verified": "2025-09-16T20:01:31.850Z"
  },
  "ws": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.website.ws",
    "last_verified": "2025-09-16T20:01:31.851Z"
  },
  "xihuan": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.teleinfo.cn",
    "last_verified": "2025-09-16T20:01:34.096Z"
  },
  "xerox": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xerox",
    "last_verified": "2025-09-16T20:01:34.098Z"
  },
  "wtf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.wtf",
    "last_verified": "2025-09-16T20:01:34.103Z"
  },
  "xin": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xin",
    "last_verified": "2025-09-16T20:01:34.105Z"
  },
  "xn--2scrj9c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:01:36.418Z"
  },
  "xn--11b4c3d": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--11b4c3d",
    "last_verified": "2025-09-16T20:01:36.418Z"
  },
  "xn--1qqw23a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ngtld.cn",
    "last_verified": "2025-09-16T20:01:36.419Z"
  },
  "xn--30rr7y": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gtld.knet.cn",
    "last_verified": "2025-09-16T20:01:36.419Z"
  },
  "xn--1ck2e1b": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--1ck2e1b",
    "last_verified": "2025-09-16T20:01:36.419Z"
  },
  "xn--3hcrj9c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:01:38.667Z"
  },
  "xn--3ds443g": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.teleinfo.cn",
    "last_verified": "2025-09-16T20:01:38.668Z"
  },
  "xn--3bst00m": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gtld.knet.cn",
    "last_verified": "2025-09-16T20:01:38.668Z"
  },
  "xn--3e0b707e": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.kr",
    "last_verified": "2025-09-16T20:01:38.668Z"
  },
  "xn--3pxu8k": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--3pxu8k",
    "last_verified": "2025-09-16T20:01:38.668Z"
  },
  "xn--42c2d9a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--42c2d9a",
    "last_verified": "2025-09-16T20:01:40.877Z"
  },
  "xn--45br5cyl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:01:40.881Z"
  },
  "xn--45q11c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gtld.knet.cn",
    "last_verified": "2025-09-16T20:01:40.886Z"
  },
  "xn--4dbrk0ce": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.isoc.org.il",
    "last_verified": "2025-09-16T20:01:40.888Z"
  },
  "xn--45brj9c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:01:40.889Z"
  },
  "xn--4gbrim": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--4gbrim",
    "last_verified": "2025-09-16T20:01:43.196Z"
  },
  "xn--55qw42g": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.conac.cn",
    "last_verified": "2025-09-16T20:01:43.196Z"
  },
  "xn--5su34j936bgsg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--5su34j936bgsg",
    "last_verified": "2025-09-16T20:01:43.197Z"
  },
  "xn--55qx5d": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ngtld.cn",
    "last_verified": "2025-09-16T20:01:43.197Z"
  },
  "xn--5tzm5g": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--5tzm5g",
    "last_verified": "2025-09-16T20:01:45.415Z"
  },
  "xn--80adxhks": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--80adxhks",
    "last_verified": "2025-09-16T20:01:45.415Z"
  },
  "xn--80ao21a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.kz",
    "last_verified": "2025-09-16T20:01:45.416Z"
  },
  "xn--6qq986b3xl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gtld.knet.cn",
    "last_verified": "2025-09-16T20:01:45.417Z"
  },
  "xn--80aqecdr1a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--80aqecdr1a",
    "last_verified": "2025-09-16T20:01:47.623Z"
  },
  "xn--80aswg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--80aswg",
    "last_verified": "2025-09-16T20:01:47.625Z"
  },
  "xn--80asehdb": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--80asehdb",
    "last_verified": "2025-09-16T20:01:47.625Z"
  },
  "xn--8y0a063a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--8y0a063a",
    "last_verified": "2025-09-16T20:01:47.632Z"
  },
  "xn--90a3ac": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.rnids.rs",
    "last_verified": "2025-09-16T20:01:47.634Z"
  },
  "xn--90ae": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.imena.bg",
    "last_verified": "2025-09-16T20:01:50.026Z"
  },
  "xn--90ais": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.cctld.by",
    "last_verified": "2025-09-16T20:01:50.027Z"
  },
  "xn--9et52u": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gtld.knet.cn",
    "last_verified": "2025-09-16T20:01:50.027Z"
  },
  "xn--9krt00a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--9krt00a",
    "last_verified": "2025-09-16T20:01:50.027Z"
  },
  "xn--9dbq2a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--9dbq2a",
    "last_verified": "2025-09-16T20:01:50.027Z"
  },
  "xn--bck1b9a5dre4c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--bck1b9a5dre4c",
    "last_verified": "2025-09-16T20:01:52.235Z"
  },
  "xn--b4w605ferd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--b4w605ferd",
    "last_verified": "2025-09-16T20:01:52.239Z"
  },
  "xn--cck2b3b": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--cck2b3b",
    "last_verified": "2025-09-16T20:01:52.265Z"
  },
  "xn--c1avg": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--c1avg",
    "last_verified": "2025-09-16T20:01:52.273Z"
  },
  "xn--c2br7g": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--c2br7g",
    "last_verified": "2025-09-16T20:01:52.274Z"
  },
  "xn--clchc0ea0b2g2a9gcd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ta.sgnic.sg",
    "last_verified": "2025-09-16T20:01:54.488Z"
  },
  "xn--cg4bki": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.kr",
    "last_verified": "2025-09-16T20:01:54.488Z"
  },
  "xn--czrs0t": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--czrs0t",
    "last_verified": "2025-09-16T20:01:54.488Z"
  },
  "xn--d1acj3b": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--d1acj3b",
    "last_verified": "2025-09-16T20:01:56.758Z"
  },
  "xn--e1a4c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.eu",
    "last_verified": "2025-09-16T20:01:56.758Z"
  },
  "xn--eckvdtc9d": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--eckvdtc9d",
    "last_verified": "2025-09-16T20:01:56.759Z"
  },
  "xn--czru2d": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gtld.knet.cn",
    "last_verified": "2025-09-16T20:01:56.760Z"
  },
  "xn--d1alf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.marnet.mk",
    "last_verified": "2025-09-16T20:01:56.760Z"
  },
  "xn--efvy88h": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--efvy88h",
    "last_verified": "2025-09-16T20:01:58.974Z"
  },
  "xn--fct429k": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--fct429k",
    "last_verified": "2025-09-16T20:01:58.976Z"
  },
  "xn--fhbei": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--fhbei",
    "last_verified": "2025-09-16T20:01:58.977Z"
  },
  "xn--fiq64b": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gtld.knet.cn",
    "last_verified": "2025-09-16T20:01:58.977Z"
  },
  "xn--fiq228c5hs": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.teleinfo.cn",
    "last_verified": "2025-09-16T20:01:58.978Z"
  },
  "xn--fiqs8s": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.cnnic.cn",
    "last_verified": "2025-09-16T20:02:01.192Z"
  },
  "xn--fiqz9s": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.cnnic.cn",
    "last_verified": "2025-09-16T20:02:01.196Z"
  },
  "xn--fpcrj9c3d": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:01.198Z"
  },
  "xn--fjq720a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--fjq720a",
    "last_verified": "2025-09-16T20:02:01.199Z"
  },
  "xn--g2xx48c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--g2xx48c",
    "last_verified": "2025-09-16T20:02:03.502Z"
  },
  "xn--gckr3f0f": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--gckr3f0f",
    "last_verified": "2025-09-16T20:02:03.504Z"
  },
  "xn--fzys8d69uvgm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--fzys8d69uvgm",
    "last_verified": "2025-09-16T20:02:03.504Z"
  },
  "xn--gecrj9c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:03.505Z"
  },
  "xn--h2brj9c8c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:05.731Z"
  },
  "xn--gk3at1e": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--gk3at1e",
    "last_verified": "2025-09-16T20:02:05.733Z"
  },
  "xn--h2brj9c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:05.734Z"
  },
  "xn--h2breg3eve": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:05.734Z"
  },
  "xn--hxt814e": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.gtld.knet.cn",
    "last_verified": "2025-09-16T20:02:05.737Z"
  },
  "xn--i1b6b1a6a2e": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--i1b6b1a6a2e",
    "last_verified": "2025-09-16T20:02:07.950Z"
  },
  "xn--j1aef": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--j1aef",
    "last_verified": "2025-09-16T20:02:07.951Z"
  },
  "xn--io0a7i": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ngtld.cn",
    "last_verified": "2025-09-16T20:02:07.952Z"
  },
  "xn--j1amh": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.dotukr.com",
    "last_verified": "2025-09-16T20:02:07.963Z"
  },
  "xn--j6w193g": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.hkirc.hk",
    "last_verified": "2025-09-16T20:02:10.243Z"
  },
  "xn--jvr189m": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--jvr189m",
    "last_verified": "2025-09-16T20:02:10.244Z"
  },
  "xn--kprw13d": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.twnic.net.tw",
    "last_verified": "2025-09-16T20:02:10.244Z"
  },
  "xn--kcrx77d1x4a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--kcrx77d1x4a",
    "last_verified": "2025-09-16T20:02:10.245Z"
  },
  "xn--kput3i": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--kput3i",
    "last_verified": "2025-09-16T20:02:12.457Z"
  },
  "xn--l1acc": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.mn",
    "last_verified": "2025-09-16T20:02:12.457Z"
  },
  "xn--lgbbat1ad8j": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.dz",
    "last_verified": "2025-09-16T20:02:12.460Z"
  },
  "xn--mgb9awbf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.om",
    "last_verified": "2025-09-16T20:02:12.461Z"
  },
  "xn--kpry57d": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.twnic.net.tw",
    "last_verified": "2025-09-16T20:02:12.462Z"
  },
  "xn--mgba3a4f16a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.ir",
    "last_verified": "2025-09-16T20:02:14.675Z"
  },
  "xn--mgbaam7a8h": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.aeda.net.ae",
    "last_verified": "2025-09-16T20:02:14.677Z"
  },
  "xn--mgba7c0bbn0a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--mgba7c0bbn0a",
    "last_verified": "2025-09-16T20:02:14.679Z"
  },
  "xn--mgbab2bd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--mgbab2bd",
    "last_verified": "2025-09-16T20:02:14.683Z"
  },
  "xn--mgbbh1a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:16.983Z"
  },
  "xn--mgbah1a3hjkrd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.mr",
    "last_verified": "2025-09-16T20:02:16.985Z"
  },
  "xn--mgbbh1a71e": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:16.985Z"
  },
  "xn--mgbca7dzdo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--mgbca7dzdo",
    "last_verified": "2025-09-16T20:02:19.195Z"
  },
  "xn--mgbgu82a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:19.207Z"
  },
  "xn--mgberp4a5d4ar": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.net.sa",
    "last_verified": "2025-09-16T20:02:19.208Z"
  },
  "xn--mgbi4ecexp": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--mgbi4ecexp",
    "last_verified": "2025-09-16T20:02:21.521Z"
  },
  "xn--mgbtx2b": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.cmc.iq",
    "last_verified": "2025-09-16T20:02:21.523Z"
  },
  "xn--mgbx4cd0ab": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.mynic.my",
    "last_verified": "2025-09-16T20:02:21.528Z"
  },
  "xn--mix891f": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.monic.mo",
    "last_verified": "2025-09-16T20:02:23.822Z"
  },
  "xn--ngbc5azd": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--ngbc5azd",
    "last_verified": "2025-09-16T20:02:23.823Z"
  },
  "xn--mxtq1m": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--mxtq1m",
    "last_verified": "2025-09-16T20:02:23.823Z"
  },
  "xn--ngbe9e0a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--ngbe9e0a",
    "last_verified": "2025-09-16T20:02:23.823Z"
  },
  "xn--mk1bu44c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--mk1bu44c",
    "last_verified": "2025-09-16T20:02:23.823Z"
  },
  "xn--nqv7fs00ema": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--nqv7fs00ema",
    "last_verified": "2025-09-16T20:02:26.044Z"
  },
  "xn--nqv7f": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--nqv7f",
    "last_verified": "2025-09-16T20:02:26.045Z"
  },
  "xn--ngbrx": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--ngbrx",
    "last_verified": "2025-09-16T20:02:26.045Z"
  },
  "xn--o3cw4h": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.thnic.co.th",
    "last_verified": "2025-09-16T20:02:28.269Z"
  },
  "xn--p1ai": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tcinet.ru",
    "last_verified": "2025-09-16T20:02:28.270Z"
  },
  "xn--p1acf": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--p1acf",
    "last_verified": "2025-09-16T20:02:28.270Z"
  },
  "xn--ogbpf8fl": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.tld.sy",
    "last_verified": "2025-09-16T20:02:28.271Z"
  },
  "xn--pssy2u": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--pssy2u",
    "last_verified": "2025-09-16T20:02:30.571Z"
  },
  "xn--q7ce6a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.la",
    "last_verified": "2025-09-16T20:02:30.572Z"
  },
  "xn--pgbs0dh": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ati.tn",
    "last_verified": "2025-09-16T20:02:30.572Z"
  },
  "xn--rovu88b": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--rovu88b",
    "last_verified": "2025-09-16T20:02:32.788Z"
  },
  "xn--qxa6a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.eu",
    "last_verified": "2025-09-16T20:02:32.792Z"
  },
  "xn--rvc1e0am3e": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:32.792Z"
  },
  "xn--s9brj9c": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:35.000Z"
  },
  "xn--t60b56a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--t60b56a",
    "last_verified": "2025-09-16T20:02:35.001Z"
  },
  "xn--ses554g": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--ses554g",
    "last_verified": "2025-09-16T20:02:35.002Z"
  },
  "xn--tckwe": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--tckwe",
    "last_verified": "2025-09-16T20:02:35.003Z"
  },
  "xn--tiq49xqyj": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--tiq49xqyj",
    "last_verified": "2025-09-16T20:02:35.004Z"
  },
  "xn--unup4y": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--unup4y",
    "last_verified": "2025-09-16T20:02:37.391Z"
  },
  "xn--vermgensberatung-pwb": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--vermgensberatung-pwb",
    "last_verified": "2025-09-16T20:02:37.391Z"
  },
  "xn--vuq861b": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.teleinfo.cn",
    "last_verified": "2025-09-16T20:02:37.391Z"
  },
  "xn--vhquv": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--vhquv",
    "last_verified": "2025-09-16T20:02:37.392Z"
  },
  "xn--vermgensberater-ctb": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--vermgensberater-ctb",
    "last_verified": "2025-09-16T20:02:37.392Z"
  },
  "xn--xhq521b": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.ngtld.cn",
    "last_verified": "2025-09-16T20:02:39.611Z"
  },
  "xn--w4r85el8fhu5dnra": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--w4r85el8fhu5dnra",
    "last_verified": "2025-09-16T20:02:39.613Z"
  },
  "xn--wgbl6a": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.registry.qa",
    "last_verified": "2025-09-16T20:02:39.614Z"
  },
  "xn--w4rs40l": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xn--w4rs40l",
    "last_verified": "2025-09-16T20:02:39.615Z"
  },
  "xn--y9a3aq": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.amnic.net",
    "last_verified": "2025-09-16T20:02:41.825Z"
  },
  "xn--yfro4i67o": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.zh.sgnic.sg",
    "last_verified": "2025-09-16T20:02:41.826Z"
  },
  "xn--xkc2dl3a5ee0h": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nixiregistry.in",
    "last_verified": "2025-09-16T20:02:41.827Z"
  },
  "xn--ygbi2ammx": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.pnina.ps",
    "last_verified": "2025-09-16T20:02:41.835Z"
  },
  "xxx": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xxx",
    "last_verified": "2025-09-16T20:02:44.130Z"
  },
  "yahoo": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.yahoo",
    "last_verified": "2025-09-16T20:02:44.130Z"
  },
  "yachts": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.yachts",
    "last_verified": "2025-09-16T20:02:44.130Z"
  },
  "xn--zfr164b": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.conac.cn",
    "last_verified": "2025-09-16T20:02:44.130Z"
  },
  "xyz": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.xyz",
    "last_verified": "2025-09-16T20:02:44.131Z"
  },
  "yandex": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.yandex",
    "last_verified": "2025-09-16T20:02:46.335Z"
  },
  "ye": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.y.net.ye",
    "last_verified": "2025-09-16T20:02:46.342Z"
  },
  "yodobashi": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.gmo",
    "last_verified": "2025-09-16T20:02:46.352Z"
  },
  "yoga": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.yoga",
    "last_verified": "2025-09-16T20:02:46.353Z"
  },
  "yokohama": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.yokohama",
    "last_verified": "2025-09-16T20:02:48.558Z"
  },
  "yt": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.yt",
    "last_verified": "2025-09-16T20:02:48.566Z"
  },
  "yun": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.teleinfo.cn",
    "last_verified": "2025-09-16T20:02:48.575Z"
  },
  "zero": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.zero",
    "last_verified": "2025-09-16T20:02:50.869Z"
  },
  "zara": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.zara",
    "last_verified": "2025-09-16T20:02:50.869Z"
  },
  "zm": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.zicta.zm",
    "last_verified": "2025-09-16T20:02:53.198Z"
  },
  "zone": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.zone",
    "last_verified": "2025-09-16T20:02:53.198Z"
  },
  "zuerich": {
    "source": "iana-scraped",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true,
    "whois_server": "whois.nic.zuerich",
    "last_verified": "2025-09-16T20:02:53.198Z"
  },
  "abarth": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "ads": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "afamilycompany": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.afamilycompany",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "aigo": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "alfaromeo": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "archi": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "e164.arpa": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.ripe.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "priv.at": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.priv.at",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "audible": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.audible",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "author": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.author",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "avianca": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "aws": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.aws",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "bbva": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.bbva",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "bentley": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.bentley",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "bom": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.gtlds.nic.br",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "boo": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "book": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.book",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "bot": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.bot",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "broadway": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.broadway",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "brussels": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.brussels",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "budapest": {
    "source": "weppos-whois-servers",
    "whois_server": "whois-dub.mm-registry.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "bugatti": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "buy": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.buy",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "bz": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-grs.info",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "za.bz": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "co.ca": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.co.ca",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "cal": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "call": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.call",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "cancerresearch": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.cancerresearch",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "career": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.career",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "caseih": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.caseih",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "cbs": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "ceb": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "channel": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "circle": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.cirle",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "cityeats": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.cityeats",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "africa.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "ar.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "br.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "cn.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "co.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "de.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "eu.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "gb.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "gr.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "hk.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.registry.hk.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "hu.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "jpn.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "kr.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "no.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "qc.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "ru.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "sa.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "se.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "uk.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "us.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "uy.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "za.com": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "comcast": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.comcast",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "cookingchannel": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.cookingchannel",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "csc": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.csc",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "dabur": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "dad": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "day": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "dclk": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "com.de": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "deal": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.deal",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "desi": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.desi",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "doosan": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.xn--cg4bki",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "duck": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.duck",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "eat": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "esq": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "esurance": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "etisalat": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "fairwinds": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.fairwinds",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "fast": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.fast",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "fiat": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "final": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.gtlds.nic.br",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "fire": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.fire",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "fly": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "foo": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "foodnetwork": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.foodnetwork",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "aeroport.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "avocat.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "chambagri.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "chirurgiens-dentistes.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "experts-comptables.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "geometre-expert.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "medecin.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "notaires.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "pharmacien.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "port.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "veterinaire.fr": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.smallregistry.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "free": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.free",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "frontdoor": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.frontdoor",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "fujixerox": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.fujixerox",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "ga": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.dot.ga",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "gbiz": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "glade": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.glade",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "global": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.global",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "globo": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.gtlds.nic.br",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "got": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.got",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "guge": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "here": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "hgtv": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.hgtv",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "inc.hk": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.registry.hk.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "ltd.hk": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.registry.hk.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "hot": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.hot",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "imdb": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.imdb",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "ing": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "iveco": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.iveco",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "jcp": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "jot": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.jot",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "joy": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.joy",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "kerrylogistics": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.kerrylogistics",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "kim": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "kindle": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.kindle",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "lancaster": {
    "source": "weppos-whois-servers",
    "whois_server": "whois-lancaster.nic.fr",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "lancia": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "lc": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-grs.info",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "lgbt": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "like": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.like",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "linde": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.linde",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "lipsy": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.lipsy",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "lixil": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.lixil",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "llc": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "locus": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.locus",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "macys": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.macys",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "maserati": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.maserati",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "med": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.med",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "meme": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "metlife": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.metlife",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "moi": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.moi",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "mov": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "mtn": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.mtn",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "nadex": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.nadex",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "nationwide": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.nationwide",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "natura": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "gb.net": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "hu.net": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "in.net": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "jp.net": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "se.net": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "uk.net": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "za.net": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.za.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "newholland": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.newholland",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "nexus": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "now": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.now",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "nowruz": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.nowruz",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "off": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.off",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "omega": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.omega",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "onyourside": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.onyourside",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "ae.org": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "eu.org": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.eu.org",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "hk.org": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.registry.hk.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "us.org": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "za.org": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.za.org",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "organic": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "orientexpress": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "origin": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "pars": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.pars",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "pay": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.pay",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "pet": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "phd": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "pin": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.pin",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "pioneer": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.gmo",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "co.pl": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.co.pl",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "prime": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.prime",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "prod": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "prof": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "promo": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "raid": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.raid",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "read": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.read",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "realestate": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.realestate",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "redstone": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.redstone",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "rightathome": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.rightathome",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "rio": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.gtlds.nic.br",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "rmit": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.aridnrs.net.au",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "room": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.room",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "rsvp": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "edu.ru": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.informika.ru",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "safe": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.safe",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "save": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.save",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "sca": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.sca",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "scjohnson": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.scjohnson",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "scor": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.scor",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "com.se": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "search": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "secure": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.secure",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "ses": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.ses",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "shaw": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "shell": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.shell",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "shia": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.shia",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "shiksha": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "showtime": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "shriram": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "silk": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.silk",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "sky": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.sky",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "smile": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.smile",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "soy": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "spot": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.spot",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "spreadbetting": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.spreadbetting",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "swatch": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.swatch",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "symantec": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.symantec",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "talk": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.talk",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "tci": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.tci",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "tiffany": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.tiffany",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "tiia": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.tiia",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "travelchannel": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.travelchannel",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "tunes": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.tunes",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "tushu": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.tushu",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "in.ua": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.in.ua",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "uol": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.gtlds.nic.br",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "virgin": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.virgin",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "vlaanderen": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.vlaanderen",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "volkswagen": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias-srs.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "wanggou": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.wanggou",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "wed": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.wed",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "wow": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.wow",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xfinity": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.xfinity",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--3oq18vl8pn36a": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.xn--3oq18vl8pn36a",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--6frz82g": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.afilias.net",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--flw351e": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--fzc2c9e2c": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.lk",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--jlq61u9w7b": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.xn--jlq61u9w7b",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--mgbaakc7dvf": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.centralnic.com",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--mgbt3dhd": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.xn--mgbt3dhd",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--node": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.itdc.ge",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--q9jyb4c": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--qcka1pmc": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.google",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--wgbh1c": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.dotmasr.eg",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "xn--xkc2al3hye2a": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.lk",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "yamaxun": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.yamaxun",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "you": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.you",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "ac.za": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.ac.za",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "alt.za": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.alt.za",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "co.za": {
    "source": "weppos-whois-servers",
    "whois_server": "coza-whois.registry.net.za",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "gov.za": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.gov.za",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "net.za": {
    "source": "weppos-whois-servers",
    "whois_server": "net-whois.registry.net.za",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "org.za": {
    "source": "weppos-whois-servers",
    "whois_server": "org-whois.registry.net.za",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "web.za": {
    "source": "weppos-whois-servers",
    "whois_server": "web-whois.registry.net.za",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  },
  "zappos": {
    "source": "weppos-whois-servers",
    "whois_server": "whois.nic.zappos",
    "port": 43,
    "encoding": "utf-8",
    "rate_limit": 1000,
    "timeout": 10000,
    "referrals_supported": true
  }
} as const;

/**
 * Get whois server configuration for a TLD
 */
export function getTLDServer(tld: string): WhoisServerConfig | undefined {
  return TLD_SERVERS[tld.toLowerCase()];
}

/**
 * Get all supported TLDs
 */
export function getSupportedTLDs(): readonly string[] {
  return Object.keys(TLD_SERVERS);
}

/**
 * Database statistics
 */
export const DATABASE_STATS = {
  totalTLDs: 1475,
  lastUpdated: '2025-09-16T20:59:42.809Z',
  sources: [
  {
    "name": "iana-scraped",
    "count": 1124
  },
  {
    "name": "manual-overrides",
    "count": 3
  },
  {
    "name": "whoisx-manual-overrides",
    "count": 109
  },
  {
    "name": "weppos-whois-servers",
    "count": 1320
  }
]
} as const;
