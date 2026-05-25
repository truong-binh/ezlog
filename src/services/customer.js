import api from "HttpClient/index";

export const getConsignmentByCustomerID = (customerID) => {
    return api.get(`/Consignment/getByCustomerForCombobox?customerId=${customerID}`);
};