sap.ui.define(
  [
    "./BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
  ],
  (BaseController, JSONModel, MessageBox, MessageToast) => {
    "use strict";

    const FIELD_IDS = [
      "inpId",
      "inpName",
      "inpDesc",
      "dpRelease",
      "dpDiscontinued",
      "inpRating",
      "inpPrice",
    ];

    return BaseController.extend("master.controller.Object", {
      onInit() {
        this.setModel(
          new JSONModel({ editMode: false, isCreate: false }),
          "objectView",
        );

        const oRouter = this.getRouter();
        oRouter
          .getRoute("RouteObject")
          .attachPatternMatched(this._onObjectMatched, this);
        oRouter
          .getRoute("RouteCreate")
          .attachPatternMatched(this._onCreateMatched, this);
        oRouter
          .getRoute("RouteMain")
          .attachPatternMatched(this._onMainMatched, this);
      },

      _onObjectMatched(oEvent) {
        const oModel = this.getModel("odataV2Model");
        const iProductId = parseInt(
          oEvent.getParameter("arguments").productId,
          10,
        );

        this._discardChanges();
        this._setMode(false, false);
        this.getView().setBindingContext(null, "odataV2Model");

        oModel.metadataLoaded().then(() => {
          this.getView().bindElement({
            path: `/${oModel.createKey("Products", { ID: iProductId })}`,
            model: "odataV2Model",
            events: {
              dataReceived: (oDataEvent) => {
                if (!oDataEvent.getParameter("data")) {
                  this._onNotFound();
                }
              },
            },
          });
        });
      },

      _onCreateMatched() {
        const oModel = this.getModel("odataV2Model");

        this._discardChanges();
        this.getView().unbindElement("odataV2Model");
        this._setMode(true, true);
        this._resetValueStates();

        oModel.metadataLoaded().then(() => {
          const oContext = oModel.createEntry("/Products", {
            properties: {
              ID: null,
              Name: "",
              Description: "",
              ReleaseDate: null,
              DiscontinuedDate: null,
              Rating: null,
              Price: null,
            },
          });
          this.getView().setBindingContext(oContext, "odataV2Model");
        });
      },

      _onMainMatched() {
        this._discardChanges();
        this._setMode(false, false);
      },

      _onNotFound() {
        MessageBox.error(this.getResourceBundle().getText("productNotFound"), {
          onClose: () => this.getRouter().navTo("RouteMain"),
        });
      },

      _setMode(bEditMode, bIsCreate) {
        const oViewModel = this.getModel("objectView");
        oViewModel.setProperty("/editMode", bEditMode);
        oViewModel.setProperty("/isCreate", bIsCreate);
      },

      _discardChanges() {
        const oModel = this.getModel("odataV2Model");
        const oContext = this.getView().getBindingContext("odataV2Model");

        if (!oContext || !oModel.hasPendingChanges()) {
          return;
        }
        if (oContext.isTransient()) {
          oModel.deleteCreatedEntry(oContext);
          this.getView().setBindingContext(null, "odataV2Model");
        } else {
          oModel.resetChanges([oContext.getPath()]);
        }
      },

      onEdit() {
        this._resetValueStates();
        this._setMode(true, false);
      },

      onCancel() {
        const bIsCreate = this.getModel("objectView").getProperty("/isCreate");

        this._discardChanges();
        this._setMode(false, false);
        if (bIsCreate) {
          this.getRouter().navTo("RouteMain");
        }
      },

      onClose() {
        this.getRouter().navTo("RouteMain");
      },

      onFieldChange(oEvent) {
        this._validateControl(oEvent.getSource());
      },

      _validateControl(oControl) {
        let bValid = false;

        if (oControl.isA("sap.m.DatePicker")) {
          bValid = oControl.isValidValue() && oControl.getValue().length > 0;
        } else if (oControl.isA("sap.m.Input")) {
          const sValue = oControl.getValue().trim();
          bValid =
            oControl.getType() === "Number"
              ? Number(sValue) > 0
              : sValue.length > 0;
        }

        oControl.setValueState(bValid ? "None" : "Error");
        return bValid;
      },

      _validateForm() {
        return FIELD_IDS.map((sId) =>
          this._validateControl(this.byId(sId)),
        ).every(Boolean);
      },

      _resetValueStates() {
        FIELD_IDS.forEach((sId) => this.byId(sId).setValueState("None"));
      },

      onSave() {
        if (!this._validateForm()) {
          return;
        }

        const oModel = this.getModel("odataV2Model");
        const oBundle = this.getResourceBundle();
        const oContext = this.getView().getBindingContext("odataV2Model");
        const bIsCreate = this.getModel("objectView").getProperty("/isCreate");
        const iProductId = oContext.getProperty("ID");

        if (!oModel.hasPendingChanges()) {
          this._setMode(false, false);
          return;
        }

        oModel.submitChanges({
          success: () => {
            MessageToast.show(
              oBundle.getText(bIsCreate ? "createSuccess" : "updateSuccess"),
            );
            this._setMode(false, false);
            if (bIsCreate) {
              this.getRouter().navTo("RouteObject", {
                productId: iProductId,
              });
            }
          },
          error: () =>
            MessageBox.error(
              oBundle.getText(bIsCreate ? "createError" : "updateError"),
            ),
        });
      },

      onDelete() {
        const oBundle = this.getResourceBundle();
        const oContext = this.getView().getBindingContext("odataV2Model");
        const sPath = oContext.getPath();

        MessageBox.confirm(
          oBundle.getText("deleteProductConfirm", [
            oContext.getProperty("Name"),
          ]),
          {
            title: oBundle.getText("confirmTitle"),
            actions: [MessageBox.Action.DELETE, MessageBox.Action.CANCEL],
            emphasizedAction: MessageBox.Action.DELETE,
            onClose: (sAction) => {
              if (sAction === MessageBox.Action.DELETE) {
                this._deleteProduct(sPath);
              }
            },
          },
        );
      },

      _deleteProduct(sPath) {
        const oModel = this.getModel("odataV2Model");
        const oBundle = this.getResourceBundle();

        oModel.remove(sPath, { groupId: "changes" });

        oModel.submitChanges({
          groupId: "changes",
          success: () => {
            MessageToast.show(oBundle.getText("deleteSuccess"));
            this.getRouter().navTo("RouteMain");
          },
          error: () => MessageBox.error(oBundle.getText("deleteError")),
        });
      },
    });
  },
);
