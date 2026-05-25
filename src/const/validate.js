export const validateEmail = value =>
    value && !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i.test(value) ?
    "Invalid email address" :
    undefined;

export const validateNumber = val =>
    val && !/^\d{1,10}$/i.test(val) ? "Sai định dạng dữ liệu" : undefined;

export const validateFirstLicencePlate = val =>
    val && !/^[1-9]{1}[0-9]{1}[A-Z]{1}$/i.test(val) ? "Sai định dạng dữ liệu" : undefined;

export const validateLastLicencePlate = val =>
    val && !/^[0-9]{4,5}$/i.test(val) ? "Sai định dạng dữ liệu" : undefined;

export const validateRequired = value => (value ? undefined : "Vui lòng không để trắng ô này");

export const formatCurrency = input => {
    if (!input) return;

    // Remove all existing commas before converting
    // This is not required if the normalize method is implemented and already removing commas
    const cleanedInput = input.replace(/,/g, "");

    // Convert to currency format
    const convertedInput = new Intl.NumberFormat().format(cleanedInput);

    return convertedInput;
};

export const normalizeCurrency = val => {
    return val.replace(/,/g, "");
};