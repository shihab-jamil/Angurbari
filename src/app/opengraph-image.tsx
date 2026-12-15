import { ImageResponse } from "next/og";

export const alt =
  "AngurBari — Fresh Bangladeshi Grapes, Grafted Saplings & Rooftop Grow Kits";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 68px",
          background:
            "linear-gradient(135deg, #2D1042 0%, #4A1D6A 52%, #2D6A4F 100%)",
          color: "#FAF8F5",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Subtle decorative circles */}
        <div
          style={{
            position: "absolute",
            top: "-110px",
            right: "-90px",
            width: "420px",
            height: "420px",
            borderRadius: "9999px",
            background: "rgba(212, 163, 89, 0.14)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-140px",
            left: "-80px",
            width: "360px",
            height: "360px",
            borderRadius: "9999px",
            background: "rgba(45, 106, 79, 0.35)",
            display: "flex",
          }}
        />

        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "14px",
                background: "#FAF8F5",
                color: "#4A1D6A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "26px",
                fontWeight: 800,
              }}
            >
              A
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
              }}
            >
              <span
                style={{
                  fontSize: "26px",
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  color: "#FAF8F5",
                }}
              >
                AngurBari
              </span>
              <span
                style={{
                  fontSize: "14px",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#E8D5B7",
                }}
              >
                Bangladesh&apos;s Vineyard Boutique
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 20px",
              borderRadius: "9999px",
              background: "rgba(250, 248, 245, 0.14)",
              border: "1px solid rgba(250, 248, 245, 0.28)",
              fontSize: "17px",
              fontWeight: 600,
              color: "#FAF8F5",
            }}
          >
            100% Chemical-Free &amp; Farm Direct
          </div>
        </div>

        {/* Center editorial headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
            maxWidth: "980px",
            zIndex: 1,
          }}
        >
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#FFFFFF",
              display: "flex",
            }}
          >
            Fresh Bangladeshi Grapes, Grafted Saplings &amp; Rooftop Grow Kits
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.4,
              color: "rgba(250, 248, 245, 0.88)",
              display: "flex",
            }}
          >
            Hand-harvested sweet grapes, climate-adapted Baikunur &amp; Black
            Magic vines, and organic rooftop vineyard kits delivered nationwide.
          </div>
        </div>

        {/* Bottom category pills + location */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(250, 248, 245, 0.22)",
            paddingTop: "24px",
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: "12px",
            }}
          >
            {["Fresh Grapes", "Grafted Saplings", "Rooftop Grow Kits"].map(
              (label) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    padding: "8px 18px",
                    borderRadius: "9999px",
                    background: "rgba(45, 106, 79, 0.65)",
                    border: "1px solid rgba(250, 248, 245, 0.25)",
                    fontSize: "17px",
                    fontWeight: 600,
                    color: "#FAF8F5",
                  }}
                >
                  {label}
                </div>
              )
            )}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "19px",
              fontWeight: 700,
              color: "#E8D5B7",
            }}
          >
            Dhaka &amp; All Bangladesh • COD / bKash / Nagad
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
