// jest-dom adds custom jest matchers for asserting on DOM nodes.
import '@testing-library/jest-dom';

import { TextEncoder, TextDecoder } from 'util';

// @ts-ignore
global.TextEncoder = TextEncoder;
// @ts-ignore
global.TextDecoder = TextDecoder;