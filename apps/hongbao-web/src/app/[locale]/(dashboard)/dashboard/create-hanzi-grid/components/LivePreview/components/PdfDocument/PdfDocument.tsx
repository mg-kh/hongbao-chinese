import {
  Document,
  DocumentProps,
  Font,
  Image,
  Page,
  Text,
  View,
} from "@react-pdf/renderer";
import React, { createElement, ReactElement } from "react";
import Row from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/components/Row/Row";
import {
  blockHeight,
  breakFlags,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/paginate";
import style from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/components/LivePreview/components/PdfDocument/pdf.style";
import { PageField } from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/schemas/CreateHanziGridSchema";
import {
  hanChars,
  StrokeMap,
} from "@/app/[locale]/(dashboard)/dashboard/create-hanzi-grid/utils/hanChars";

Font.register({
  family: "MiSans",
  src: "/assets/fonts/MiSans-Regular.ttf",
});
Font.register({
  family: "MiSansMyanmar",
  src: "/assets/fonts/MiSansMyanmar-Regular.ttf",
});

// react-pdf hyphenates by default, which splits pinyin like "chuáng" onto two
// lines. Keep every word whole.
Font.registerHyphenationCallback((word) => [word]);

const WATERMARK = "HONG BAO CHINESE ONLINE CLASS";
const WATERMARK_TOPS = ["30%", "40%", "50%", "60%", "70%"];

export interface PdfDocumentProps {
  website_name: string;
  website_type: string;
  hidePinyin: boolean;
  pages: PageField[];
  strokeMap: StrokeMap;
}

/** Flattens a form page into practice blocks, flagging sheet breaks. */
const pageBlocks = (
  page: PageField | undefined,
  strokeMap: StrokeMap,
  hidePinyin: boolean,
) => {
  const blocks = (page?.rows ?? []).flatMap((row, rowIndex) =>
    hanChars(row?.text).map((char) => ({
      key: `${rowIndex}-${char}`,
      props: {
        char,
        word: row.text.trim(),
        pinyin: row.phinyin?.trim() ?? "",
        pos: row.pos ?? undefined,
        strokes: strokeMap[char],
        hidePinyin,
      },
    })),
  );
  const breaks = breakFlags(
    blocks.map((b) => blockHeight(b.props.strokes?.length ?? 0, hidePinyin)),
  );
  return blocks.map((b, i) => ({
    ...b,
    props: { ...b.props, breakBefore: breaks[i] },
  }));
};

/** Pure render of the worksheet; all data (incl. strokes) comes in via props. */
const PdfDocument: React.FC<PdfDocumentProps> = ({
  website_name,
  website_type,
  hidePinyin,
  pages,
  strokeMap,
}) => {
  return (
    <Document title={website_name} creator={website_name}>
      {pages.map((page, pageIndex) => (
        <Page key={pageIndex} size="A4" style={style.page}>
          {WATERMARK_TOPS.map((top) => (
            <Text key={top} style={[style.watermark, { top }]} fixed>
              {WATERMARK}
            </Text>
          ))}

          {/* Header: `fixed` repeats it on every sheet this page wraps onto */}
          <View style={style.header_container} fixed>
            <View style={style.logo_text_container}>
              {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image */}
              <Image src="/assets/logo.png" style={style.logo} />
              <View>
                <Text style={style.header_title}>{website_name}</Text>
                <Text style={style.header_subtitle}>{website_type}</Text>
              </View>
            </View>
            <Text
              style={style.header_text}
              render={({ pageNumber, totalPages }) =>
                `${pageNumber} / ${totalPages}`
              }
            />
          </View>

          {/* One practice block per character of each row */}
          {pageBlocks(page, strokeMap, hidePinyin).map((b) => (
            <Row key={b.key} {...b.props} />
          ))}
        </Page>
      ))}
    </Document>
  );
};

/** Element for pdf(): its typing wants a <Document>, which this renders. */
export const pdfElement = (props: PdfDocumentProps) =>
  createElement(PdfDocument, props) as unknown as ReactElement<DocumentProps>;

export default PdfDocument;
