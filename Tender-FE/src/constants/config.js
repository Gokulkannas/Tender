

import { isDev } from "./devmode";

const devApiBaseURL = "http://127.0.0.1:8000";
const prodApiBaseURL = "https://dms.aero360.co.in/api3";

const config = {
  apiBaseURL: isDev ? devApiBaseURL : prodApiBaseURL,
};

export default config;
