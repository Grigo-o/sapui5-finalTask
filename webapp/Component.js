sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel",
    "master/model/models",
  ],
  (UIComponent, JSONModel, models) => {
    "use strict";

    const LAYOUTS = {
      RouteMain: "OneColumn",
      RouteCreate: "TwoColumnsMidExpanded",
      RouteObject: "TwoColumnsMidExpanded",
    };

    return UIComponent.extend("master.Component", {
      metadata: {
        manifest: "json",
        interfaces: ["sap.ui.core.IAsyncContentCreation"],
      },

      init() {
        UIComponent.prototype.init.apply(this, arguments);

        this.setModel(models.createDeviceModel(), "device");
        this.setModel(new JSONModel({ layout: "OneColumn" }), "appView");

        const oRouter = this.getRouter();
        oRouter.attachRouteMatched((oEvent) => {
          this.getModel("appView").setProperty(
            "/layout",
            LAYOUTS[oEvent.getParameter("name")] || "OneColumn",
          );
        });
        oRouter.initialize();
      },
    });
  },
);
