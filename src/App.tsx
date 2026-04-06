/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import ImageEditor from './components/ImageEditor';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none opacity-50" />
      <div className="relative z-10 py-12 px-4 sm:px-6 lg:px-8">
        <ImageEditor />
      </div>
    </div>
  );
}

