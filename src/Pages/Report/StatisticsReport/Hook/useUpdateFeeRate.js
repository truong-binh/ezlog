import { actionsUpdateFeeRate } from 'actions'
import { convertToNumber } from 'commons/formatedNumber'
import { isEmptyArray } from 'commons/utils'
import { useCallback, useRef } from 'react'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'

export default function useUpdateFeeRate({ handleSearch }) {
    const dispactch = useDispatch()
    const itemsRef = useRef([])

    const handleClickItem = useCallback((item) => {
        itemsRef.current = item
    }, [])

    const handleUpdateFeeRate = useCallback((data = itemsRef.current) => {
        if (isEmptyArray(data)) {
            toast.warn("Bạn chưa chọn chuyến")
            return
        }
        const payload = data.map(item => ({ Id: convertToNumber(item.Id) }))
        dispactch(actionsUpdateFeeRate(payload)).then(res => {
            handleSearch()
            toast.info("Cập nhật thành công")
        }).catch(err => {
            toast.error("Cập nhật thất bại")
        })
    }, [itemsRef.current, handleSearch])

    return {
        dataItemsClick: itemsRef.current,
        handleClickItem,
        handleUpdateFeeRate
    }
}
