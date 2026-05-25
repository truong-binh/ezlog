import { isEmptyArray } from 'commons/utils';
import React, { memo } from 'react'
import { toast } from 'react-toastify';
import * as XLSX from "xlsx";
import { LOAD } from './FormNormManagement';
import { useDispatch } from 'react-redux';
import { actionCreateManyContractFeeRateInfo } from 'actions/normmanagementAction';
import { convertToNumber } from 'commons/formatedNumber';

const getIsLoad = (label) => {
    const result = LOAD.find(item => item.label.trim().toLocaleLowerCase() === label.trim().toLocaleLowerCase())
    return result?.value ?? false
}

function ImportExcel({ handleSearch }) {
    const dispatch = useDispatch()

    const handleSubmit = (data) => {
        const payload = data.map(item => {
            return {
                CalculatingCategory: item.ApplyFor,
                IsLoad: getIsLoad(item.StatusCar),
                Phase: item.TransportFeePhase,
                Route: item.Route,
                FeeRate1: convertToNumber(item.FeeRate),
                FeeRate2: convertToNumber(item.FeeRate2),
                FeeRate3: convertToNumber(item.FeeRate3),
                OilTax: convertToNumber(item.TaxOil),
                RatioPhase: convertToNumber(item.AllocationRate),
                Note: item.Note,
            }
        })
        dispatch(actionCreateManyContractFeeRateInfo(payload)).then(res => {
            toast.info("Import file thành công")
            handleSearch()
        }).catch(err => {
            toast.error("Import file thất bại!")
        })

    }

    const readExcel = (file) => {
        try {
            const fileReader = new FileReader();
            fileReader.readAsArrayBuffer(file);

            fileReader.onload = (e) => {
                const bufferArray = e.target.result;
                const wb = XLSX.read(bufferArray, { type: "buffer" });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);
                const filterData = data.filter((item, index) => {
                    const index0 = index === 0
                    const Route = item.Route
                    const TransportFeePhase = item.TransportFeePhase
                    const ApplyFor = item.ApplyFor
                    return !index0 && Route && TransportFeePhase && ApplyFor
                })
                if (isEmptyArray(filterData)) {
                    toast.error("File Không hợp lệ hoặc không có dữ liệu!")
                    return
                }
                handleSubmit(filterData)
            };
        } catch (err) {
         console.log(err)
        }
    };

    return (
        <>
            <label
                className="btn btn-success"
                onChange={(e) => {
                    const file = e.target.files[0];
                    readExcel(file);
                }}
                htmlFor="formId">
                <input name="" type="file" id="formId" accept='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' hidden />
                <i className="fa fa-upload " aria-hidden="true"></i> Import file
            </label>
        </>
    )
}

export default memo(ImportExcel)