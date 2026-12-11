sap.ui.define(["sap/ui/core/mvc/Controller"], (Controller) => {
  "use strict";

  return Controller.extend("master.controller.BaseController", {
    getModel(sName) {
      return this.getView().getModel(sName);
    },

    setModel(oModel, sName) {
      return this.getView().setModel(oModel, sName);
    },

    getResourceBundle() {
      return this.getOwnerComponent().getModel("i18n").getResourceBundle();
    },

    getRouter() {
      return this.getOwnerComponent().getRouter();
    },
  });
});
