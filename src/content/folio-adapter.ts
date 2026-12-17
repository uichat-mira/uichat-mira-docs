import folioContent from "virtual:folio/content";
import { prepareSiteDocuments } from "./site-documents";

export const { allDocs, blogDocsNewestFirst, siteAreas } = prepareSiteDocuments(folioContent);
