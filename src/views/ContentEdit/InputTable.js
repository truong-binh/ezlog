import React, { useEffect, useState } from 'react';
import ContentEditable from 'react-contenteditable';
import Select, { components } from 'react-select';
import { normalizeInputToReadableString, numberOf } from 'commons/MathUtils';
import { checkValidateString, checkValueField } from 'commons/ValidateEditable';

import './style.css';

function InputTable(props) {
  // props: value, fieldName , type , handleSubmit, disabled, item, isAcceptNegative, options
  const htmlDefault = props.type === 'text' ? props.value : props.value ? props.value.toString() : '0';
  useEffect(() => {
    setHtmlValue(htmlDefault ?? '');
  }, [props.value]);
  const [error, setError] = useState(undefined);
  const [htmlValue, setHtmlValue] = useState('');
  const [menuIsOpen, setMenuIsOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const handleValidate = (value, type, fieldName) => {
    const isAcceptNegative = props.isAcceptNegative ? true : false;
    let isCurrency = true;
    switch (type) {
      case 'price':
        return checkValueField(value, 12, isCurrency);
      case 'Currency':
        return checkValueField(value, 14, isCurrency, isAcceptNegative);
      case 'number':
        isCurrency = false;
        return checkValueField(value, 14, isCurrency, isAcceptNegative);
      case 'Note':
        return checkValidateString(value, 100, false);
      default:
        return null;
    }
  };
  const handleChange = (evt) => {
    let value =
      props.type === 'number' || props.type === 'text' || (props.isAcceptNegative && evt.target.value === '-')
        ? evt.target.value
        : numberOf(evt.target.value);
    let error = handleValidate(evt.target.value, props.type, props.fieldName);
    const valueString =
      props.type === 'number' || props.type === 'text'
        ? value.toString()
        : normalizeInputToReadableString(value, props.isAcceptNegative || false);
    setHtmlValue(valueString ?? '');
    setError(error);
  };
  const handleSubmit = (e) => {
    setIsFocus(false);
    if (e.target.textContent === htmlDefault) return;
    if (error) return;
    const value = props.type === 'text' ? e.target.textContent : numberOf(e.target.textContent);
    let payload = props.item;
    const fieldName = props.fieldName;
    payload[fieldName] = value;
    if (props.handleSubmit) {
      props.handleSubmit(payload);
    }
  };
  
  // Handle select change
  const handleSelectChange = (selectedOption) => {
    // Convert to number for Int32 backend fields, or null if cleared
    const value = selectedOption ? (Number(selectedOption.value) || selectedOption.value) : null;
    let payload = props.item;
    const fieldName = props.fieldName;
    payload[fieldName] = value;
    if (props.handleSubmit) {
      props.handleSubmit(payload);
    }
    setMenuIsOpen(false);
    setSearchInput('');
  };
  
  // Handle input change for search
  const handleInputChange = (input, { action }) => {
    if (action === 'input-change') {
      setSearchInput(input);
    }
    return input;
  };
  
  // Custom filter for better search
  const customFilterOption = (option, inputValue) => {
    if (!inputValue) return true;
    const searchText = inputValue.toLowerCase();
    const label = option.label.toLowerCase();
    return label.includes(searchText);
  };
  
  // Get options to display based on search state
  const getDisplayOptions = () => {
    if (!props.options || !Array.isArray(props.options)) {
      return [];
    }
    
    // If user is typing to search, show all options (will be filtered by customFilterOption)
    if (searchInput && searchInput.length > 0) {
      return props.options;
    }
    
    // Find selected option
    const selectedOption = props.value 
      ? props.options.find(opt => opt.value === props.value)
      : null;
    
    // If there's a selected value, show all options
    if (selectedOption) {
      return props.options;
    }
    
    // Otherwise, limit to 10 options initially
    return props.options.slice(0, 10);
  };
  
  // Custom components for dropdown with search hint
  const CustomMenuList = (menuListProps) => {
    const totalEmployees = props.options?.length || 0;
    const showHint = totalEmployees > 0 && !searchInput;
    
    return (
      <components.MenuList {...menuListProps}>
        {showHint && (
          <div style={{
            padding: '12px 16px',
            backgroundColor: '#fff9e6',
            borderBottom: '3px solid #ffd93d',
            fontSize: '14px',
            color: '#8b6914',
            fontWeight: '700',
            marginBottom: '5px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            textAlign: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>⌨️</span>
              <span style={{ fontSize: '15px' }}>BẠN CÓ THỂ GÕ NGAY ĐỂ TÌM KIẾM</span>
            </div>
            <div style={{ fontSize: '12px', fontWeight: '500', color: '#a0811a' }}>
              Tìm trong {totalEmployees} nhân viên
            </div>
          </div>
        )}
        {searchInput && (
          <div style={{
            padding: '10px 12px',
            backgroundColor: '#e3f2fd',
            borderBottom: '2px solid #2196f3',
            fontSize: '13px',
            color: '#1565c0',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ fontSize: '16px' }}>🔍</span>
            <span>Đang tìm: "<strong style={{ color: '#0d47a1' }}>{searchInput}</strong>"</span>
          </div>
        )}
        {menuListProps.children}
      </components.MenuList>
    );
  };
  
  // Find selected option
  const selectedOption = props.options && props.value 
    ? props.options.find(opt => opt.value === props.value)
    : null;
  
  const heightDiv = !error ? '100%' : 'calc(100% - 40px)';
  const [isFocus, setIsFocus] = useState(false);
  const fontSize = isFocus ? 25 : null;
  
  // Render select dropdown
  if (props.type === 'select') {
    const totalOptions = props.options?.length || 0;
    
    return (
      <div style={{ width: '100%' }}>
        <Select
          value={selectedOption}
          onChange={handleSelectChange}
          onInputChange={handleInputChange}
          filterOption={customFilterOption}
          options={getDisplayOptions()}
          components={{ MenuList: CustomMenuList }}
          isDisabled={props.disabled}
          isClearable
          isSearchable
          autoFocus={false}
          openMenuOnClick={true}
          openMenuOnFocus={true}
          blurInputOnSelect={true}
          captureMenuScroll={false}
          placeholder="⌨️ Gõ để tìm..."
          noOptionsMessage={({ inputValue }) => 
            inputValue ? `❌ Không tìm thấy "${inputValue}"` : "Không có dữ liệu"
          }
          loadingMessage={() => "⏳ Đang tải..."}
          menuPortalTarget={document.body}
          menuPosition="fixed"
          menuShouldScrollIntoView={false}
          styles={{
            control: (base, state) => ({
              ...base,
              minHeight: '35px',
              minWidth: '200px',
              fontSize: '13px',
              backgroundColor: state.isFocused ? '#fffef7' : 'white',
              borderColor: state.isFocused ? '#ff6b6b' : '#cccccc',
              borderWidth: '2px',
              boxShadow: state.isFocused ? '0 0 8px rgba(255, 107, 107, 0.3)' : base.boxShadow,
              cursor: 'text',
              '&:hover': {
                borderColor: '#ff6b6b',
              }
            }),
            menuPortal: (base) => ({
              ...base,
              zIndex: 9999
            }),
            menu: (base) => ({
              ...base,
              zIndex: 9999,
              width: 'auto',
              minWidth: '300px',
              marginTop: '2px'
            }),
            menuList: (base) => ({
              ...base,
              maxHeight: '250px',
              overflowY: 'auto',
            }),
            option: (base, state) => ({
              ...base,
              fontSize: '13px',
              padding: '8px 12px',
              backgroundColor: state.isSelected 
                ? '#2684FF' 
                : state.isFocused 
                ? '#deebff' 
                : 'white',
              color: state.isSelected ? 'white' : '#333',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }),
            singleValue: (base) => ({
              ...base,
              fontSize: '13px',
              color: '#333'
            }),
            placeholder: (base) => ({
              ...base,
              color: '#ff6b6b',
              fontSize: '13px',
              fontWeight: '600',
            }),
            input: (base) => ({
              ...base,
              fontSize: '14px',
              color: '#333',
              margin: '0px',
              paddingTop: '0px',
              paddingBottom: '0px',
              fontWeight: '500',
              caretColor: '#ff6b6b',
            }),
            valueContainer: (base) => ({
              ...base,
              padding: '2px 8px',
            }),
            indicatorSeparator: (base) => ({
              ...base,
              backgroundColor: '#cccccc',
            }),
            dropdownIndicator: (base, state) => ({
              ...base,
              color: state.isFocused ? '#2684FF' : '#999',
              '&:hover': {
                color: '#2684FF',
              }
            })
          }}
          onMenuOpen={() => setMenuIsOpen(true)}
          onMenuClose={() => {
            setMenuIsOpen(false);
            setSearchInput('');
          }}
        />
        {error && <div><span className="error">{error}</span></div>}
        <div style={{ 
          fontSize: '12px', 
          color: '#d63031',
          backgroundColor: '#fff5f5',
          padding: '8px 12px',
          marginTop: '4px', 
          borderRadius: '4px',
          border: '2px dashed #ff7675',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '18px' }}>👉</span>
          <span style={{ fontWeight: '600', flex: 1 }}>
            Click vào ô select phía trên, sau đó <strong style={{ 
              backgroundColor: '#ffeaa7', 
              padding: '2px 6px', 
              borderRadius: '3px',
              color: '#2d3436'
            }}>GÕ PHÍM</strong> tên/mã nhân viên ngay để tìm kiếm
          </span>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <ContentEditable
        html={htmlValue}
        className={!props.disabled ? `edit-content` : 'edit-content-disable'}
        onChange={(e) => handleChange(e)}
        onBlur={(e) => handleSubmit(e)}
        style={fontSize ? { fontSize: fontSize, height: heightDiv } : { height: heightDiv }}
        onFocus={() => setIsFocus(true)}
        disabled={props.disabled}
      />
      <div>{error ? <span className="error">{error}</span> : null}</div>
    </>
  );
}

export default React.memo(InputTable);
