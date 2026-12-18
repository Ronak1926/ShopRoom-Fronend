import { createContext } from "react";

/**
 * How much a design is shrunk or enlarged on screen (1 = its own size). A photo inside it reads this to ask
 * the image host for only the pixels that will actually be shown, so a thumbnail of a design does not
 * download its full-size photos.
 */
export const PreviewScaleContext = createContext(1);
