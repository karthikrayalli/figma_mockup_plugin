// This plugin will open a window to prompt the user to enter a number, and
// it will then create that many rectangles on the screen.

// This file holds the main code for plugins. Code in this file has access to
// the *figma document* via the figma global object.
// You can access browser APIs in the <script> tag inside "ui.html" which has a
// full browser environment (See https://www.figma.com/plugin-docs/how-plugins-run).

// This shows the HTML page in "ui.html".
figma.showUI(__html__, { width: 840, height: 680 });

// Calls to "parent.postMessage" from within the HTML page will trigger this
// callback. The callback will be passed the "pluginMessage" property of the
// posted message.
figma.ui.onmessage =  (msg: {type: string, count?: number, width?: number, bytes?: number[]}) => {
  // One way of distinguishing between different types of messages sent from
  // your HTML page is to use an object with a "type" property like this.
  if (msg.type === 'create-shapes') {
    // This plugin creates rectangles on the screen.
    const numberOfRectangles = msg.count || 0;

    const nodes: SceneNode[] = [];
    for (let i = 0; i < numberOfRectangles; i++) {
      const rect = figma.createRectangle();
      rect.x = i * 150;
      rect.fills = [{ type: 'SOLID', color: { r: 1, g: 0.5, b: 0 } }];
      figma.currentPage.appendChild(rect);
      nodes.push(rect);
    }
    figma.currentPage.selection = nodes;
    figma.viewport.scrollAndZoomIntoView(nodes);
  }

  if (msg.type === 'insert-mockup-image' && msg.bytes && msg.width) {
    const bytes = new Uint8Array(msg.bytes);
    const image = figma.createImage(bytes);
    const { width } = msg;

    // We don't know intrinsic height without decoding; approximate via 16:9 then update when possible.
    // Create a rectangle sized by width with a 16:9 default height.
    const defaultHeight = Math.round((width / 16) * 9);
    const rect = figma.createRectangle();
    rect.resizeWithoutConstraints(width, defaultHeight);

    rect.fills = [
      {
        type: 'IMAGE',
        scaleMode: 'FILL',
        imageHash: image.hash
      } as ImagePaint
    ];

    figma.currentPage.appendChild(rect);

    // Center near viewport center
    const center = figma.viewport.center;
    rect.x = center.x - rect.width / 2;
    rect.y = center.y - rect.height / 2;

    figma.currentPage.selection = [rect];
    figma.viewport.scrollAndZoomIntoView([rect]);
  }

  if (msg.type === 'cancel') {
    figma.closePlugin();
  }
};
