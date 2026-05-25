import React, { Fragment } from 'react';

import Tags from './Tags';

import './TagsInput.css';

const isArrayEqual = (array1, array2) => {
  return !!array1 && !!array2 && !(array1 < array2 || array1 > array2);
};

class TagsInput extends React.PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      tags: [],
      inputValue: '',
      inputMaxWidth: 0,
      tagsMaxWidth: 0,
      tagsWidth: 0
    };
    this.wrapperRef = React.createRef();
    this.tagsRef = React.createRef();
  }

  componentDidMount() {
    // this.updateInputWidth();
  }

  static getDerivedStateFromProps(props, state) {
    if (
      props.input &&
      props.input.value &&
      Array.isArray(props.input.value) &&
      !isArrayEqual(props.input.value, state.tags)
    ) {
      return {
        ...state,
        tags: props.input.value
      };
    }
    return state;
  }

  onChange = (event) => {
    const value = event.target.value;
    this.setState({ inputValue: value });
  };

  addTag(tag, eventName) {
    // console.log('addTag START', this.state.tags);
    let changedTags = [...this.state.tags];
    const value = tag.replace(/[,\n]/g, '');
    const tagHasExisted = this.state.tags.includes(value);
    // console.log(value, tagHasExisted);
    if (value !== '' && !tagHasExisted) {
      changedTags = [...this.state.tags, value];
      // console.log('changed tags', changedTags);
      this.setState({ tags: changedTags, inputValue: '' });
      if (this.props.input && this.props.input.onChange) {
        // console.log('call onChange', this.props.input);
        this.props.input.onChange(changedTags);
      }
    }
    if (eventName === 'onBlur' && this.props.input && this.props.input.onBlur) {
      this.props.input.onBlur(changedTags);
    }
    // console.log('addTag END');
  }

  onKeyUp = (event) => {
    // console.log('onKeyUp START');
    if (event.key === 'Enter' || event.key === ',') {
      let value = this.state.inputValue;
      this.addTag(value);
    }
    // console.log('onKeyUp END');
  };

  onBlur = (event) => {
    // console.log('onBlur START');
    let value = this.state.inputValue;
    this.addTag(value, 'onBlur');
    // console.log('onBlur END');
  };

  handleCloseTag = (tag, index) => {
    const changedTags = [...this.state.tags];
    changedTags.splice(index, 1);
    this.setState({ tags: changedTags });
    if (this.props.input && this.props.input.onChange) {
      this.props.input.onChange(changedTags);
    }
    // this.updateInputWidth();
  };

  render() {
    return (
      <Fragment>
        <div
          className="tags-input-wrapper"
          ref={(ref) => (this.wrapperRef = ref)}
          style={{ ...this.props.styleTagInput }}
        >
          <span ref={(ref) => (this.tagsRef = ref)} style={{ display: 'inline-flex', overflow: 'auto' }}>
            <Tags
              value={this.state.tags}
              handleCloseTag={this.handleCloseTag}
              isValidFormat={this.props.isValidFormat}
              formatValue={this.props.formatValue}
            />
          </span>
          <input
            {...this.props.input}
            type="text"
            className="tags-input"
            onChange={(event) => this.onChange(event)}
            onKeyUp={(event) => this.onKeyUp(event)}
            value={this.state.inputValue}
            placeholder={this.props.placeholder}
            onBlur={(event) => this.onBlur(event)}
          />
          {this.props.append ? (
            <div className="input-group-append">
              <span className="input-group-text">{this.props.append}</span>
            </div>
          ) : null}

          <input type="hidden" value={this.state.tags.toString()} />
          <span className="tags-extends"></span>
        </div>
      </Fragment>
    );
  }
}

export default TagsInput;
