"use client";

import React from "react";
import { useWebsiteConfig } from "@/context/webconfig-context";
import Link from "next/link";

const Footer = () => {
  const { config } = useWebsiteConfig();
  const socialProfiles = config?.socialProfiles;

  const locations = [
    { name: "RS Puram", href: "#" },
    { name: "Saibaba Colony", href: "#" },
    { name: "GN Mills", href: "#" },
    { name: "Peelamedu", href: "#" },
  ];

  const legalLinks = [
    { name: "Terms & Conditions", href: "/terms-of-use" },
    { name: "All Rights Reserved", href: "#", isStatic: true },
    { name: "Privacy Policy", href: "/privacy-policy" },
  ];

  return (
    <footer className="w-full bg-[#F9F9F9] pt-20">
      <div className="w-full mx-auto px-[5%]">
        {/* Main Footer Container */}
        <div className="flex flex-col lg:flex-row items-start justify-between gap-12 lg:gap-24">

          {/* Left Section: Heading */}
          <div className="w-full lg:max-w-[574px] shrink-0 mt-[27px]">
            <h2
              className="text-black font-bold text-2xl md:text-3xl lg:text-4xl"
              style={{
                fontFamily: '"Graphik Trial", var(--font-montserrat), sans-serif',
                lineHeight: '1.2',
                color: '#000000',
                fontWeight: 600,
                letterSpacing: '-1px'
              }}
            >
              Prepared with care, <br className="hidden md:block" />
              delivered with love.
              <span className="inline-block align-middle ml-2">
                <svg width="49" height="44" viewBox="535 146 49 44" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[40px] md:w-[48px] h-auto">
                  <path d="M571.449 146.574C562.719 146.574 559.512 155.495 559.512 155.495C559.512 155.495 556.348 146.574 547.559 146.574C540.953 146.574 533.422 151.81 536.203 163.711C538.984 175.612 559.536 190.438 559.536 190.438C559.536 190.438 580.012 175.612 582.797 163.711C585.578 151.81 578.589 146.574 571.449 146.574Z" fill="#F44336" />
                  <path d="M546.212 147.463C553.065 147.463 556.468 154.83 557.567 157.814C557.723 158.24 558.317 158.252 558.496 157.838L559.5 155.491C558.085 150.973 554.197 146.574 547.559 146.574C544.81 146.574 541.905 147.483 539.646 149.399C541.642 148.088 543.981 147.463 546.212 147.463ZM571.449 146.574C569.341 146.574 567.421 147.032 565.923 147.957C566.975 147.55 568.277 147.463 569.568 147.463C576.027 147.463 581.808 152.36 579.199 163.679C576.959 173.397 563.875 185.187 559.878 189.685C559.623 189.972 559.536 190.434 559.536 190.434C559.536 190.434 580.011 175.608 582.797 163.707C585.578 151.81 578.601 146.574 571.449 146.574Z" fill="#CC3333" />
                  <path d="M540.789 152.89C542.283 151.025 544.953 149.483 547.216 151.26C548.439 152.22 547.905 154.188 546.81 155.017C545.216 156.228 543.829 156.958 542.857 158.854C542.275 159.994 541.925 161.241 541.746 162.512C541.674 163.014 541.016 163.137 540.769 162.695C539.088 159.715 538.61 155.611 540.789 152.89ZM564.743 156.81C564.042 156.81 563.548 156.133 563.803 155.479C564.277 154.276 564.891 153.113 565.628 152.077C566.72 150.547 568.795 149.654 570.11 150.583C571.457 151.531 571.282 153.427 570.337 154.344C568.309 156.308 565.751 156.81 564.743 156.81Z" fill="#FF8A80" />
                </svg>
              </span>
            </h2>
          </div>

          {/* Right Section: Lists Container */}
          <div className="flex flex-col md:flex-row items-start justify-start gap-12 md:gap-16 lg:gap-24 w-full lg:w-auto pb-12">

            <div className="flex flex-col gap-6 lg:gap-8 w-auto min-w-0">
              <h3 className="font-semibold text-black text-xl md:text-2xl" style={{ fontFamily: '"Graphik Trial", sans-serif' }}>Locations</h3>
              <ul className="flex flex-col gap-3 md:gap-4">
                {locations.map((loc) => (
                  <li key={loc.name}>
                    <Link href={loc.href} className="text-black hover:opacity-70 transition-opacity text-sm md:text-base font-normal" style={{ fontFamily: '"Graphik Trial", sans-serif', lineHeight: '1.4' }}>
                      {loc.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Socials Column */}
            <div className="flex flex-col gap-6 lg:gap-8 w-auto min-w-0">
              <h3 className="font-semibold text-black text-xl md:text-2xl" style={{ fontFamily: '"Graphik Trial", sans-serif' }}>Socials</h3>
              <ul className="flex flex-col gap-3 md:gap-4">
                <li>
                  <a href={socialProfiles?.instagram || "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-[11px] text-black hover:opacity-70 transition-opacity text-sm md:text-base font-normal">
                    <svg width="18" height="18" viewBox="1411.72 113.667 16.61 16.667" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                      <path fillRule="evenodd" clipRule="evenodd" d="M1424.45 116.55C1424.25 116.55 1424.06 116.609 1423.89 116.719C1423.73 116.829 1423.6 116.985 1423.53 117.168C1423.45 117.35 1423.43 117.551 1423.47 117.745C1423.51 117.939 1423.6 118.118 1423.74 118.257C1423.88 118.397 1424.06 118.493 1424.25 118.531C1424.45 118.57 1424.65 118.55 1424.83 118.474C1425.02 118.399 1425.17 118.27 1425.28 118.106C1425.39 117.941 1425.45 117.748 1425.45 117.55C1425.45 117.285 1425.34 117.031 1425.16 116.843C1424.97 116.656 1424.72 116.55 1424.45 116.55ZM1428.28 118.567C1428.27 117.876 1428.14 117.192 1427.9 116.542C1427.69 115.986 1427.36 115.482 1426.93 115.067C1426.52 114.64 1426.02 114.312 1425.46 114.109C1424.81 113.864 1424.13 113.731 1423.43 113.717C1422.55 113.667 1422.27 113.667 1420 113.667C1417.73 113.667 1417.45 113.667 1416.57 113.717C1415.87 113.731 1415.19 113.864 1414.54 114.109C1413.99 114.315 1413.48 114.642 1413.07 115.067C1412.64 115.48 1412.31 115.984 1412.11 116.542C1411.86 117.19 1411.73 117.875 1411.72 118.567C1411.67 119.45 1411.67 119.734 1411.67 122C1411.67 124.267 1411.67 124.55 1411.72 125.434C1411.73 126.126 1411.86 126.811 1412.11 127.459C1412.31 128.017 1412.64 128.521 1413.07 128.934C1413.48 129.359 1413.99 129.686 1414.54 129.892C1415.19 130.137 1415.87 130.269 1416.57 130.284C1417.45 130.334 1417.73 130.334 1420 130.334C1422.27 130.334 1422.55 130.334 1423.43 130.284C1424.13 130.269 1424.81 130.137 1425.46 129.892C1426.02 129.689 1426.52 129.361 1426.93 128.934C1427.36 128.519 1427.69 128.015 1427.9 127.459C1428.14 126.809 1428.27 126.125 1428.28 125.434C1428.28 124.55 1428.33 124.267 1428.33 122C1428.33 119.734 1428.33 119.45 1428.28 118.567ZM1426.78 125.334C1426.78 125.863 1426.68 126.387 1426.5 126.884C1426.37 127.246 1426.15 127.574 1425.88 127.842C1425.6 128.117 1425.28 128.33 1424.92 128.467C1424.42 128.649 1423.9 128.744 1423.37 128.75C1422.53 128.792 1422.23 128.8 1420.03 128.8C1417.84 128.8 1417.53 128.8 1416.7 128.75C1416.15 128.761 1415.6 128.677 1415.08 128.5C1414.74 128.356 1414.43 128.144 1414.17 127.875C1413.89 127.608 1413.68 127.28 1413.55 126.917C1413.35 126.413 1413.23 125.877 1413.22 125.334C1413.22 124.5 1413.17 124.192 1413.17 122C1413.17 119.809 1413.17 119.5 1413.22 118.667C1413.22 118.126 1413.32 117.59 1413.51 117.084C1413.66 116.732 1413.88 116.418 1414.17 116.167C1414.42 115.88 1414.73 115.652 1415.08 115.5C1415.59 115.317 1416.13 115.221 1416.67 115.217C1417.5 115.217 1417.81 115.167 1420 115.167C1422.19 115.167 1422.5 115.167 1423.33 115.217C1423.86 115.223 1424.39 115.319 1424.88 115.5C1425.26 115.641 1425.6 115.869 1425.88 116.167C1426.15 116.424 1426.36 116.736 1426.5 117.084C1426.69 117.591 1426.78 118.127 1426.78 118.667C1426.83 119.5 1426.83 119.809 1426.83 122C1426.83 124.192 1426.83 124.5 1426.78 125.334ZM1420 117.725C1419.15 117.727 1418.33 117.979 1417.63 118.45C1416.93 118.921 1416.38 119.589 1416.06 120.37C1415.73 121.151 1415.65 122.011 1415.82 122.839C1415.98 123.668 1416.39 124.429 1416.99 125.026C1417.59 125.623 1418.35 126.03 1419.18 126.194C1420.01 126.358 1420.87 126.273 1421.65 125.949C1422.43 125.625 1423.09 125.077 1423.56 124.375C1424.03 123.672 1424.28 122.845 1424.28 122C1424.28 121.438 1424.17 120.881 1423.96 120.361C1423.74 119.841 1423.43 119.369 1423.03 118.972C1422.63 118.575 1422.16 118.26 1421.64 118.046C1421.12 117.832 1420.56 117.723 1420 117.725ZM1420 124.775C1419.45 124.775 1418.91 124.613 1418.46 124.308C1418 124.003 1417.65 123.569 1417.44 123.062C1417.23 122.555 1417.17 121.997 1417.28 121.459C1417.39 120.921 1417.65 120.426 1418.04 120.038C1418.43 119.65 1418.92 119.386 1419.46 119.279C1420 119.172 1420.55 119.227 1421.06 119.437C1421.57 119.647 1422 120.002 1422.31 120.459C1422.61 120.915 1422.78 121.451 1422.78 122C1422.78 122.365 1422.7 122.726 1422.56 123.062C1422.42 123.399 1422.22 123.705 1421.96 123.963C1421.7 124.22 1421.4 124.425 1421.06 124.564C1420.73 124.704 1420.36 124.775 1420 124.775Z" fill="black" />
                    </svg>
                    <span className="text-sm md:text-base" style={{ fontFamily: '"Graphik Trial", sans-serif', lineHeight: '1.4' }}>Instagram</span>
                  </a>
                </li>
                <li>
                  <a href={socialProfiles?.youTube || "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-[11px] text-black hover:opacity-70 transition-opacity text-sm md:text-base font-normal">
                    <svg width="18" height="18" viewBox="1411.69 167.868 17.06 12.265" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                      <path fillRule="evenodd" clipRule="evenodd" d="M1418.66 170.964C1418.56 170.907 1418.45 170.876 1418.34 170.875C1418.23 170.874 1418.12 170.902 1418.03 170.956C1417.93 171.011 1417.85 171.09 1417.79 171.185C1417.74 171.281 1417.71 171.389 1417.71 171.5V176.5C1417.71 176.611 1417.74 176.719 1417.79 176.815C1417.85 176.91 1417.93 176.989 1418.03 177.044C1418.12 177.098 1418.23 177.126 1418.34 177.125C1418.45 177.123 1418.56 177.093 1418.66 177.036L1422.82 174.536C1422.91 174.48 1422.99 174.402 1423.04 174.308C1423.1 174.214 1423.13 174.108 1423.13 174C1423.13 173.892 1423.1 173.786 1423.04 173.692C1422.99 173.598 1422.91 173.52 1422.82 173.464L1418.66 170.964ZM1421.29 174L1418.96 175.396V172.604L1421.29 174Z" fill="black" />
                      <path fillRule="evenodd" clipRule="evenodd" d="M1424.19 167.868C1421.4 167.65 1418.6 167.65 1415.81 167.868L1413.94 168.014C1413.39 168.057 1412.87 168.284 1412.46 168.658C1412.05 169.031 1411.78 169.531 1411.69 170.077C1411.25 172.675 1411.25 175.326 1411.69 177.924C1411.78 178.47 1412.05 178.969 1412.46 179.343C1412.87 179.717 1413.39 179.943 1413.94 179.986L1415.81 180.133C1418.6 180.351 1421.4 180.351 1424.19 180.133L1426.06 179.986C1426.61 179.943 1427.13 179.717 1427.54 179.343C1427.95 178.969 1428.22 178.47 1428.31 177.924C1428.75 175.326 1428.75 172.674 1428.31 170.077C1428.22 169.531 1427.95 169.031 1427.54 168.658C1427.13 168.284 1426.61 168.057 1426.06 168.014L1424.19 167.868ZM1415.91 169.114C1418.63 168.901 1421.37 168.901 1424.1 169.114L1425.96 169.26C1426.53 169.304 1426.99 169.727 1427.08 170.284C1427.49 172.744 1427.49 175.256 1427.08 177.717C1427.03 177.988 1426.9 178.236 1426.7 178.421C1426.49 178.607 1426.24 178.719 1425.96 178.74L1424.1 178.886C1421.37 179.099 1418.63 179.099 1415.91 178.886L1414.04 178.74C1413.77 178.719 1413.51 178.607 1413.3 178.421C1413.1 178.236 1412.97 177.988 1412.92 177.717C1412.51 175.256 1412.51 172.744 1412.92 170.284C1412.97 170.013 1413.1 169.765 1413.3 169.58C1413.51 169.394 1413.77 169.282 1414.04 169.26L1415.91 169.114Z" fill="black" />
                    </svg>
                    <span className="text-sm md:text-base" style={{ fontFamily: '"Graphik Trial", sans-serif', lineHeight: '1.4' }}>Youtube</span>
                  </a>
                </li>
                <li>
                  <a href={socialProfiles?.facebook || "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-[11px] text-black hover:opacity-70 transition-opacity text-sm md:text-base font-normal">
                    <svg width="18" height="18" viewBox="1415.83 217.667 8.75 16.667" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                      <path d="M1421.67 227.25H1423.75L1424.58 223.917H1421.67V222.25C1421.67 221.392 1421.67 220.584 1423.33 220.584H1424.58V217.784C1424.31 217.748 1423.29 217.667 1422.2 217.667C1419.94 217.667 1418.33 219.048 1418.33 221.584V223.917H1415.83V227.25H1418.33V234.334H1421.67V227.25Z" fill="black" />
                    </svg>
                    <span className="text-sm md:text-base" style={{ fontFamily: '"Graphik Trial", sans-serif', lineHeight: '1.4' }}>Facebook</span>
                  </a>
                </li>
                <li>
                  <a href={socialProfiles?.twitter || "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-[11px] text-black hover:opacity-70 transition-opacity text-sm md:text-base font-normal">
                    <svg width="18" height="18" viewBox="1410 268 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                      <path d="M1425.75 268.938H1428.82L1422.12 276.615L1430 287.063H1423.83L1418.99 280.727L1413.46 287.063H1410.39L1417.56 278.849L1410 268.939H1416.33L1420.69 274.729L1425.75 268.938ZM1424.67 285.223H1426.37L1415.4 270.682H1413.58L1424.67 285.223Z" fill="black" />
                    </svg>
                    <span className="text-sm md:text-base" style={{ fontFamily: '"Graphik Trial", sans-serif', lineHeight: '1.4' }}>Twitter</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Legal Column */}
            <div className="flex flex-col gap-6 lg:gap-8 w-auto min-w-0">
              <h3 className="font-semibold text-black text-xl md:text-2xl" style={{ fontFamily: '"Graphik Trial", sans-serif' }}>Legal</h3>
              <ul className="flex flex-col gap-3 md:gap-4">
                {legalLinks.map((link) => (
                  <li key={link.name}>
                    {link.isStatic ? (
                      <span className="text-black text-sm md:text-base font-normal" style={{ fontFamily: '"Graphik Trial", sans-serif', lineHeight: '1.4' }}>{link.name}</span>
                    ) : (
                      <Link href={link.href} className="text-black hover:opacity-70 transition-opacity text-sm md:text-base font-normal" style={{ fontFamily: '"Graphik Trial", sans-serif', lineHeight: '1.4' }}>
                        {link.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Green Bottom Bar (Title Case) */}
      <div
        className="w-full py-[10px]"
        style={{ backgroundColor: config.theme.primary || '#14A842' }}
      >
        <div className="max-w-[1892px] mx-auto text-center text-white text-[14px] font-semibold" style={{ fontFamily: '"Graphik Trial", sans-serif' }}>
          Powered by Zervfoods
        </div>
      </div>
    </footer>
  );
};

export default Footer;
