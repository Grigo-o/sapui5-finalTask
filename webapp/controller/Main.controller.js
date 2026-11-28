sap.ui.define(
  ["./BaseController", "sap/ui/model/Filter", "sap/ui/model/FilterOperator"],
  (BaseController, Filter, FilterOperator) => {
    "use strict";

    return BaseController.extend("master.controller.Main", {
      onInit() {
        const oRouter = this.getRouter();

        oRouter
          .getRoute("RouteObject")
          .attachPatternMatched(this._onObjectMatched, this);
        oRouter
          .getRoute("RouteMain")
          .attachPatternMatched(this._onNoSelection, this);
        oRouter
          .getRoute("RouteCreate")
          .attachPatternMatched(this._onNoSelection, this);
      },

      _onObjectMatched(oEvent) {
        this._sSelectedId = oEvent.getParameter("arguments").productId;
        this._syncSelection();
      },

      _onNoSelection() {
        this._sSelectedId = null;
        this._syncSelection();
      },

      _syncSelection() {
        const oList = this.byId("productsList");

        oList.removeSelections(true);
        if (!this._sSelectedId) {
          return;
        }

        const oItem = oList
          .getItems()
          .find(
            (oListItem) =>
              String(
                oListItem.getBindingContext("odataV2Model").getProperty("ID"),
              ) === this._sSelectedId,
          );

        if (oItem) {
          oList.setSelectedItem(oItem);
        }
      },

      onUpdateFinished() {
        this._syncSelection();
      },

      onSelectionChange(oEvent) {
        const iProductId = oEvent
          .getParameter("listItem")
          .getBindingContext("odataV2Model")
          .getProperty("ID");

        this.getRouter().navTo("RouteObject", { productId: iProductId });
      },

      onCreate() {
        this.getRouter().navTo("RouteCreate");
      },

      onSearch(oEvent) {
        const sQuery =
          oEvent.getParameter("newValue") ?? oEvent.getParameter("query");
        const aFilters = [];

        if (sQuery && sQuery.trim()) {
          aFilters.push(
            new Filter({
              path: "Name",
              operator: FilterOperator.Contains,
              value1: sQuery.trim(),
              caseSensitive: false,
            }),
          );
        }

        this.byId("productsList").getBinding("items").filter(aFilters);
      },
    });
  },
);
