import { Html, Head, Main, NextScript } from "next/document";

declare const __PORTFOLIO_CSS__: string;
declare const __PORTFOLIO_SCRIPT__: string;

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <style dangerouslySetInnerHTML={{ __html: __PORTFOLIO_CSS__ }} />
      </Head>
      <body>
        <div className="field-layer" aria-hidden="true">
          <canvas className="field" />
        </div>
        <Main />
        {process.env.NODE_ENV === "production" && (
          <script dangerouslySetInnerHTML={{ __html: __PORTFOLIO_SCRIPT__ }} />
        )}
        <NextScript />
      </body>
    </Html>
  );
}
