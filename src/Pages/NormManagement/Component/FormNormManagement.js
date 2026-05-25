import { actionGetCalculatingCategory, actionGetRoutes, getTransportFeePhase } from 'actions';
import { actionCreateContractFeeRateInfo, actionUpdateContractFeeRateInfo } from 'actions/normmanagementAction';
import { getValue, normalizeToOptions } from 'commons/SelectUtils';
import { checkValueSelect } from 'commons/ValidateType';
import { retrieveFormValues } from 'commons/utils';
import React, { memo, useEffect } from 'react'
import { connect, useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Button, Col, Form, FormGroup, Label, Row } from 'reactstrap';
import { Field, reduxForm } from 'redux-form';
import SearchableSelectInput from 'views/FormComponent/SearchableSelectInput';
import renderField from 'views/FormComponent/renderField';
import { OverlayWrapper } from 'views/ConditionalWrapper';

export const LOAD = [
    { value: true, label: 'Có tải' },
    { value: false, label: 'Không tải' },
]

function FormNormManagement(props) {
    const dispatch = useDispatch()
    const { invalid, handleSearch, handleCloseModal, formData, defaultValue, PHASE_CATEGORY_ID_PROPS } = props;
    const { listRoute } = useSelector(state => state.oilNormReducers)
    const { calculatingCategories } = useSelector(state => state.commonStore)
    const { TransportFeePhase } = useSelector(state => state.transportCostReducers)

    const handleSubmit = () => {
        const payload = {
            CalculatingCategoryId: getValue(formData.CalculatingCategoryId),
            IsLoad: getValue(formData.IsLoad),
            PhaseId: getValue(formData.PhaseId),
            RouteId: getValue(formData.RouteId),

            DestinationId: formData?.RouteId?.DestinationId ?? formData.DestinationId,
            StartingPointId: formData?.RouteId?.StartingPointId ?? formData.StartingPointId,

            FeeRate1: Number(formData.FeeRate1),
            FeeRate2: Number(formData.FeeRate2),
            FeeRate3: Number(formData.FeeRate3),
            OilTax: Number(formData.OilTax),
            RatioPhase: Number(formData.RatioPhase),
            Note: formData.Note,
            Id: formData.Id,
        }

        let promise
        if (defaultValue?.Id) {
            promise = dispatch(actionUpdateContractFeeRateInfo(payload))
        } else {
            promise = dispatch(actionCreateContractFeeRateInfo(payload))
        }

        promise.then(res => {
            handleSearch()
            handleCloseModal()
            const message = defaultValue?.Id ? 'Cập nhật thành công' : "Thêm mới thành công"
            toast.info(message)
        }).catch(err => {
            const message = defaultValue?.Id ? 'Cập nhật thất bại' : "Thêm mới thất bại"
            const resMessage = err?.response?.data?.message
            toast.error(resMessage ?? message)
        })
    }

    useEffect(() => {
        dispatch(actionGetRoutes())
        dispatch(actionGetCalculatingCategory())
        dispatch(getTransportFeePhase({ PhaseCategoryId: PHASE_CATEGORY_ID_PROPS }))
    }, [])
    return (
        <OverlayWrapper>
            <Form onSubmit={handleSubmit}>
            <Row>
                <Col md={12}>
                    <FormGroup>
                        <Label for="RouteId">Tuyến đường  <span style={{ color: 'red' }}>*</span>{' '}</Label>
                        <Field
                            type="select"
                            name="RouteId"
                            options={normalizeToOptions(listRoute, 'RouteName')}
                            component={SearchableSelectInput}
                            validate={checkValueSelect}
                            placeholder="Chọn Tuyến đường"
                        ></Field>
                    </FormGroup>
                </Col>
            </Row>
            <Row>
                <Col md={12}>
                    <FormGroup>
                        <Label for="PhaseId">Giai đoạn  <span style={{ color: 'red' }}>*</span>{' '}</Label>
                        <Field
                            type="select"
                            name="PhaseId"
                            options={normalizeToOptions(TransportFeePhase, 'PhaseName')}
                            component={SearchableSelectInput}
                            validate={checkValueSelect}
                            placeholder="Chọn giai đoạn"
                        ></Field>
                    </FormGroup>
                </Col>
            </Row>
            <Row>
                <Col md={6}>
                    <FormGroup>
                        <Label for="CalculatingCategoryId">Áp dụng cho chuyến ?  <span style={{ color: 'red' }}>*</span>{' '}</Label>
                        <Field
                            type="select"
                            name="CalculatingCategoryId"
                            options={normalizeToOptions(calculatingCategories, 'Name')}
                            component={SearchableSelectInput}
                            validate={checkValueSelect}
                            placeholder="Chọn áp dụng chuyến"
                        ></Field>
                    </FormGroup>
                </Col>
                <Col md={6}>
                    <FormGroup>
                        <Label for="IsLoad">Có tải  <span style={{ color: 'red' }}>*</span>{' '}</Label>
                        <Field
                            type="select"
                            name="IsLoad"
                            options={LOAD}
                            component={SearchableSelectInput}
                            validate={checkValueSelect}
                            placeholder="Chọn có tải"
                        ></Field>
                    </FormGroup>
                </Col>
            </Row>
            <Row>
                <Col>
                    <FormGroup>
                        <Label>Dầu thuế</Label>
                        <Field component={renderField} name="OilTax" type="number" label="Nhập dầu thuế" />
                    </FormGroup>
                </Col>
                <Col>
                    <FormGroup>
                        <Label>Tỉ lệ phân bổ</Label>
                        <Field component={renderField} name="RatioPhase" type="number" label="Nhập tỉ lệ phân bổ" />
                    </FormGroup>
                </Col>
            </Row>
            <Row>
                <Col>
                    <FormGroup>
                        <Label>Định mức cước</Label>
                        <Field component={renderField} name="FeeRate1" type="number" label="Nhập định mức cước" />
                    </FormGroup>
                </Col>
                <Col>
                    <FormGroup>
                        <Label>Định mức cước 2</Label>
                        <Field component={renderField} name="FeeRate2" type="number" label="Nhập định mức cước 2" />
                    </FormGroup>
                </Col>
                <Col>
                    <FormGroup>
                        <Label>Định mức cước 3</Label>
                        <Field component={renderField} name="FeeRate3" type="number" label="Nhập định mức cước 3" />
                    </FormGroup>
                </Col>
            </Row>
            <Row>
                <Col>
                    <FormGroup>
                        <Label>Ghi chú</Label>
                        <Field component={renderField} name="Note" type="textarea" label="Nhập ghi chú" />
                    </FormGroup>
                </Col>
            </Row>
            <Button onClick={handleSubmit} className="float-right mt-2 ml-3" color="success" disabled={invalid}>
                <i className="fa fa-save"></i>&nbsp; Lưu
            </Button>
            <Button onClick={handleCloseModal} className="float-right mt-2" color="secondary">
                <i className="fa fa-times"></i>&nbsp; Đóng
            </Button>
            </Form>
        </OverlayWrapper>
    )
}


const mapStateToProps = (state, props) => {
    const formData = retrieveFormValues(state, 'FormNormManagement');
    return {
        initialValues: {
            ...props.defaultValue,
        },
        formData: formData
    };
};

export default connect(mapStateToProps)(
    reduxForm({
        form: 'FormNormManagement'
    })(memo(FormNormManagement))
);
